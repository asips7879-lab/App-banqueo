# Recorta el halo de célula madre en piezas (aro, 3 células y sus caras tristes) y lleva las 4 escenas del logro al
# lienzo 9:16. Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/halo.py
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/halo-celula-madre')
PX = 5  # píxeles por unidad de Hemi
ARO = (94, 26)  # ancho y alto del aro por fuera, en unidades de Hemi (HALO en js/mascota.js)
MARGEN = 8  # alrededor del aro, para el brillo
CELULA = 19  # lado del cuadro de cada célula, en unidades
# Caja de cada célula en su ilustración: x0, y0, x1, y1
CELULAS = {
    'halo-frente': {'rojo': (385, 810, 600, 1000), 'blanco': (812, 792, 1014, 995), 'plaqueta': (912, 985, 1130, 1206)},
    'hemi-triste': {'rojo': (380, 335, 595, 526), 'blanco': (810, 312, 1016, 518), 'plaqueta': (918, 506, 1140, 730)},
}
LIENZO = (1500, 2667)
BAJAR = 740  # escenas: deja el halo por debajo del cartel del cierre


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def guardar(rel, im, calidad=90):
    out = os.path.join(RAIZ, rel)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    cv2.imwrite(out, im, [cv2.IMWRITE_WEBP_QUALITY, calidad])
    print(f'  {rel} {im.shape[1]}x{im.shape[0]} {os.path.getsize(out) / 1024:.1f} KB')


def mayor(m):
    _, grupo, datos, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    return grupo == 1 + np.argmax(datos[1:, cv2.CC_STAT_AREA])


def linea_rosa(im):
    # El borde fucsia del aro (ni el rosa claro del relleno ni el rojo del cuerpo)
    h, s, v = cv2.split(cv2.cvtColor(im, cv2.COLOR_BGR2HSV))
    return (h > 163) & (h < 177) & (s > 125) & (v > 190)


def aro():
    """El aro sin células (plano americano), llevado de su elipse inclinada a la elipse recta de ARO."""
    im = leer('plano-americano')
    m = np.zeros(im.shape[:2], np.uint8)
    m[90:560] = linea_rosa(im)[90:560]
    ys, xs = np.nonzero(mayor(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9)))) & (m > 0))
    casco = cv2.convexHull(np.stack([xs, ys], 1).astype(np.int32))[:, 0].astype(np.float32)
    (cx, cy), (d1, d2), ang = cv2.fitEllipse(casco[casco[:, 0] < im.shape[1] - 4])  # sin el corte de la hoja
    if d1 < d2:
        d1, d2, ang = d2, d1, ang - 90
    t = np.deg2rad((ang + 90) % 180 - 90)
    g = 3 * PX  # se trabaja al triple y se achica al final: bordes suaves
    ejes, tam = (ARO[0] * g // 2, ARO[1] * g // 2), ((ARO[0] + 2 * MARGEN) * g, (ARO[1] + 2 * MARGEN) * g)
    c = (tam[0] // 2, tam[1] // 2)
    A = np.diag([2 * ejes[0] / d1, 2 * ejes[1] / d2]) @ [[np.cos(t), np.sin(t)], [-np.sin(t), np.cos(t)]]
    M = np.hstack([A, (np.array(c) - A @ [cx, cy])[:, None]]).astype(np.float32)
    a = cv2.warpAffine(im, M, tam, flags=cv2.INTER_CUBIC, borderValue=(255, 255, 255))
    # La hoja corta la punta derecha del aro (2 unidades): se completa con su línea y el color de al lado
    falta = cv2.warpAffine(np.zeros(im.shape[:2], np.uint8), M, tam, borderValue=255)
    falta = cv2.dilate(falta, np.ones((7, 7), np.uint8))
    linea = np.zeros(falta.shape, np.uint8)
    cv2.ellipse(linea, c, (ejes[0] - 5, ejes[1] - 5), 0, 0, 360, 255, 12)
    a[(linea > 0) & (falta > 0)] = np.median(im[linea_rosa(im)], 0)
    a = cv2.inpaint(a, ((falta > 0) & (linea == 0)).astype(np.uint8), 9, cv2.INPAINT_TELEA)
    # Forma: la elipse de fuera menos el hueco (lo que queda encerrado por la línea de adentro)
    alfa = np.zeros(falta.shape, np.uint8)
    cv2.ellipse(alfa, c, (ejes[0] - 2, ejes[1] - 2), 0, 0, 360, 255, -1)
    h, s, _ = cv2.split(cv2.cvtColor(a, cv2.COLOR_BGR2HSV))
    borde = cv2.morphologyEx(((h > 160) & (h < 178) & (s > 90)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9)))
    cv2.floodFill(borde, None, c, 2)
    alfa[cv2.dilate((borde == 2).astype(np.uint8), np.ones((7, 7))) > 0] = 0
    alfa = cv2.GaussianBlur(alfa, (5, 5), 0).astype(float) / 255
    # Brillo suave, del color del suyo
    brillo = np.minimum(cv2.GaussianBlur(alfa, (0, 0), 2.6 * g) * 0.9, 0.55) * (1 - alfa)
    total = alfa + brillo
    rgb = (a * alfa[..., None] + np.array([150, 222, 255.0]) * brillo[..., None]) / np.maximum(total, 1e-3)[..., None]
    # Se achica con el color multiplicado por su alfa, para que el fondo no manche el borde
    pre = cv2.resize(np.dstack([rgb * total[..., None], total]), None, fx=1 / 3, fy=1 / 3, interpolation=cv2.INTER_AREA)
    out = np.dstack([pre[..., :3] / np.maximum(pre[..., 3:], 1e-3), pre[..., 3] * 255])
    guardar('img/accesorios/halo-aro.webp', out.clip(0, 255).astype(np.uint8))


def celulas():
    for ref, cajas in CELULAS.items():
        im = leer(ref)
        for nombre, (x0, y0, x1, y1) in cajas.items():
            r = im[y0:y1, x0:x1]
            h, s, v = cv2.split(cv2.cvtColor(r, cv2.COLOR_BGR2HSV))
            # Su contorno, siempre más oscuro que el aro y el brillo; dentro de él, todo es célula
            m = mayor(cv2.morphologyEx((v < 175).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5))))
            cs, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            a = np.zeros(m.shape, np.uint8)
            cv2.drawContours(a, [max(cs, key=cv2.contourArea)], -1, 255, -1)
            a = cv2.erode(a, np.ones((3, 3), np.uint8))
            ys, xs = np.nonzero(a)
            lado = max(np.ptp(xs), np.ptp(ys)) + 3
            cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
            rgba = np.dstack([r, a])
            rgba[a == 0, :3] = np.median(r[(a > 0) & (v < 150)], 0) if ((a > 0) & (v < 150)).any() else 60
            e = CELULA * PX / lado
            M = np.float32([[e, 0, CELULA * PX / 2 - e * cx], [0, e, CELULA * PX / 2 - e * cy]])
            # Primero suaviza (cv2.warpAffine no promedia al achicar)
            rgba = cv2.GaussianBlur(rgba, (0, 0), max(0.3, 0.35 / e))
            out = cv2.warpAffine(rgba, M, (CELULA * PX, CELULA * PX), flags=cv2.INTER_LINEAR)
            guardar(f"img/accesorios/halo-{nombre}{'-triste' if ref == 'hemi-triste' else ''}.webp", out)


def escenas():
    for n in (1, 2, 3, 4):
        im = np.full((LIENZO[1], LIENZO[0], 3), 255, np.uint8)
        r = leer(f'escena-{n}')[: LIENZO[1] - BAJAR]
        im[BAJAR:BAJAR + len(r)] = r
        im[im.min(2) > 247] = 255  # el ruido casi blanco del fondo
        guardar(f'img/logros/celula-madre-{n}.webp', cv2.resize(im, (720, 1280), interpolation=cv2.INTER_AREA), 88)


if __name__ == '__main__':
    aro()
    celulas()
    escenas()
