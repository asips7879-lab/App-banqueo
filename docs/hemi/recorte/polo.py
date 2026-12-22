# Recorta el polo «Yo ♥ hemoglobina» y lo acomoda al cuerpo de Hemi: polo sin corazón, corazón (rojo y rosado), brillos y manga.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/polo.py
# Imprime POLO_IMG, CORAZON_IMG y MANGA_IMG = [x, y, ancho, alto] (unidades de Hemi) para js/mascota.js.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/polo-hemoglobina')
PX, FINO = 6, 3  # píxeles por unidad de Hemi; se trabaja al triple y se achica al final
G = PX * FINO
LINEA = (26, 28, 43)  # el contorno de Hemi (BGR)
POLO = (48, 124, 140, 62)  # caja de salida en Hemi: x, y, ancho, alto
# El polo a la medida de Hemi (curvas de Bézier): el borde de abajo va de hombro a hombro y el cuello lo cierra.
# Los hombros quedan debajo de las mangas.
BORDE = [((52.6, 131.5), (54.5, 135.5), (57.5, 140), (59.5, 145)), ((59.5, 145), (60.5, 150), (60, 155), (60.5, 161.5)),
         ((60.5, 161.5), (76, 175), (97, 182), (118, 182)), ((118, 182), (139, 182), (160, 175), (175.5, 161.5)),
         ((175.5, 161.5), (176, 155), (175.5, 150), (176.5, 145)), ((176.5, 145), (178.5, 140), (181.5, 135.5), (183.4, 131.5))]
CUELLO = [((52.4, 131), (67, 143.4), (92, 147.5), (118, 147.5)), ((118, 147.5), (144, 147.5), (169, 143.4), (183.6, 131))]
# Del dibujo a Hemi: escala en x, en y, y qué punto cae en qué punto. La tela se estira; las letras y el corazón, casi no.
TELA = (0.267, 0.1724, (285, 852), (57, 185))
LETRAS = (0.132, 0.1228, (511, 372), (118, 152.8))
ZONA_LETRAS, ZONA_CORAZON = (325, 355, 700, 590), (512, 356, 680, 510)  # en el dibujo: x0, y0, x1, y1
# Destellos sobre el corazón: cuadro y centro
BRILLOS = [[('secuencia-1', (551, 396))], [('secuencia-3', (636, 390)), ('secuencia-3', (595, 487))]]
# Manga: recta y angosta, a la medida del brazo. La base (hombro) en x = 0 y el brazo hacia +x
MANGA = (-6, -11, 24, 22)
CREMA, FRANJAS, PUNO = (6.4, 7.8), (16.4, 7.4), 8.4  # (largo, medio ancho) hasta cada parte; medio ancho del hombro


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def curva(tramos):
    t = np.linspace(0, 1, 30)[:, None]
    return np.vstack([(1 - t) ** 3 * a + 3 * t * (1 - t) ** 2 * b + 3 * t * t * (1 - t) * c + t ** 3 * d
                      for a, b, c, d in np.array(tramos, float)])


def en_caja(puntos, caja):
    return np.round((np.array(puntos, float) - caja[:2]) * G * 16).astype(np.int32)


def linea(lienzo, puntos, caja, color, grosor):
    cv2.polylines(lienzo, [en_caja(puntos, caja)], False, color, round(grosor * G), cv2.LINE_AA, 4)


def llevar(im, sitio, caja, **k):
    kx, ky, (ox, oy), (hx, hy) = sitio
    M = np.float32([[kx * G, 0, (hx - ox * kx - caja[0]) * G], [0, ky * G, (hy - oy * ky - caja[1]) * G]])
    return cv2.warpAffine(im, M, (round(caja[2] * G), round(caja[3] * G)), flags=cv2.INTER_CUBIC, **k)


def guardar(nombre, color, alfa):
    """Achica con el color multiplicado por su alfa (sin halos) y guarda."""
    a = alfa.astype(np.float32)[..., None] / 255
    p = cv2.resize(np.dstack([color * a, a]), None, fx=1 / FINO, fy=1 / FINO, interpolation=cv2.INTER_AREA)
    out = np.dstack([p[..., :3] / np.maximum(p[..., 3:], 1e-3), p[..., 3] * 255]).clip(0, 255).astype(np.uint8)
    f = os.path.join(RAIZ, 'img/accesorios', nombre + '.webp')
    cv2.imwrite(f, out, [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'  {nombre}.webp {out.shape[1]}x{out.shape[0]} {os.path.getsize(f) / 1024:.1f} KB')


def forma_corazon(im):
    """El corazón con su borde: la mancha de color más grande de su zona, sin huecos."""
    x0, y0, x1, y1 = ZONA_CORAZON
    m = np.zeros(im.shape[:2], np.uint8)
    m[y0:y1, x0:x1] = cv2.cvtColor(im[y0:y1, x0:x1], cv2.COLOR_BGR2HSV)[..., 1] > 110
    c = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
    return cv2.GaussianBlur(cv2.drawContours(np.zeros_like(m), [c], -1, 255, -1), (3, 3), 0)


def polo(im, corazon):
    # Tela sin estampado; las letras se ponen encima con su propia escala
    x0, y0, x1, y1 = ZONA_LETRAS
    zona = np.zeros(im.shape[:2], np.uint8)
    zona[y0:y1, x0:x1] = 255
    tinta = (im.max(2) < 200).astype(np.uint8) * 255 & zona
    limpio = cv2.dilate(tinta | corazon, np.ones((13, 13), np.uint8))
    tela = llevar(cv2.inpaint(im, limpio, 5, cv2.INPAINT_TELEA), TELA, POLO)
    letras = np.where(cv2.dilate(corazon, np.ones((5, 5), np.uint8)) > 0, 0, zona).astype(np.uint8)
    # Cuánto tapa cada letra: de la tela (0) a la tinta (1)
    oscuro = ((235 - im.max(2).astype(np.float32)) / 90).clip(0, 1) * (letras > 0)
    a = llevar(oscuro, LETRAS, POLO).clip(0, 1)[..., None]
    b = llevar(im, LETRAS, POLO)
    tela = (tela * (1 - a) + b * a).clip(0, 255).astype(np.uint8)
    borde, cuello = curva(BORDE), curva(CUELLO)
    azul = np.median(im[270:292, 480:540].reshape(-1, 3), 0).tolist()
    linea(tela, cuello, POLO, LINEA, 10)
    linea(tela, cuello, POLO, azul, 5.6)
    alfa = np.zeros(tela.shape[:2], np.uint8)
    cv2.fillPoly(alfa, [en_caja(np.vstack([borde, cuello[::-1] - (0, 2)]), POLO)], 255, cv2.LINE_AA, 4)
    linea(tela, borde, POLO, LINEA, 2.6)
    linea(alfa, borde, POLO, 255, 2.6)
    guardar('polo-hemoglobina', tela, alfa)


def manga(im):
    alto, ancho = round(MANGA[3] * G), round(MANGA[2] * G)

    def pieza(origen, destino):
        P = cv2.getPerspectiveTransform(np.float32(origen), np.float32((np.array(destino) - MANGA[:2]) * G))
        return cv2.warpPerspective(im, P, (ancho, alto), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

    (b, b1), (l, c), b0 = CREMA, FRANJAS, PUNO
    out = pieza([(236, 258), (274, 366), (266, 462), (178, 346)], [(-5, -b0), (-5, b0), (b, b1), (b, -b1)])
    corte = round((b - MANGA[0]) * G)
    out[:, corte:] = pieza([(178, 346), (288, 474), (240, 516), (133, 404)], [(b, -b1), (b, b1), (l, c), (l, -c)])[:, corte:]
    hombro = [(-1 - 3.2 * np.sin(t), -b0 * np.cos(t)) for t in np.linspace(0, np.pi, 30)]
    lados = [(-1, -b0), (b, -b1), (l, -c), (l, c), (b, b1), (-1, b0)]
    alfa = np.zeros((alto, ancho), np.uint8)
    cv2.fillPoly(alfa, [en_caja(hombro + lados[::-1], MANGA)], 255, cv2.LINE_AA, 4)
    for puntos, grosor in ((hombro, 1.5), (lados, 2.3)):
        linea(out, puntos, MANGA, LINEA, grosor)
        linea(alfa, puntos, MANGA, 255, grosor)
    guardar('polo-manga', out, alfa)


if __name__ == '__main__':
    base = leer('polo')
    corazon = forma_corazon(base)
    polo(base, corazon)
    manga(base)
    x0, y0, x1, y1 = ZONA_CORAZON
    kx, ky, (ox, oy), (hx, hy) = LETRAS
    caja = [round(v, 2) for v in (hx + (x0 - ox) * kx, hy + (y0 - oy) * ky, (x1 - x0) * kx, (y1 - y0) * ky)]
    a = llevar(corazon, LETRAS, caja)
    rojo = llevar(base, LETRAS, caja)
    guardar('polo-corazon', rojo, a)
    guardar('polo-corazon-rosado', (rojo + (255 - rojo.astype(np.float32)) * (0.55, 0.45, 0.4)), a)
    for i, grupo in enumerate(BRILLOS, 1):
        # Solo lo blanco de cada destello: así sirve sobre el corazón rojo y sobre el rosado
        blanco = np.zeros(base.shape[:2], np.float32)
        for cuadro, (x, y) in grupo:
            m = cv2.circle(np.zeros(base.shape[:2], np.uint8), (x, y), 26, 1, -1)
            blanco = np.maximum(blanco, ((leer(cuadro).min(2).astype(np.float32) - 90) / 150).clip(0, 1) * m * (corazon > 0))
        b = llevar(blanco, LETRAS, caja).clip(0, 1) * 255
        guardar(f'polo-brillo-{i}', np.full((*b.shape, 3), 255, np.float32), b)
    print(f'POLO_IMG = {list(POLO)}; CORAZON_IMG = {caja}; MANGA_IMG = {list(MANGA)}')
