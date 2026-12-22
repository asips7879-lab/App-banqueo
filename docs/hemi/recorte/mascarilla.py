# Recorta la mascarilla de burbujas (celeste y gris, sin sus asas) y las burbujas sueltas de los 4 cuadros.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/mascarilla.py
# Imprime BURBUJAS_* = [x, y, ancho, alto] para js/mascota.js, en unidades de Hemi y ya en su sitio.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/mascarilla-burbujas')
ESCALA, CENTRO, SITIO = 0.148, (512, 512), (118, 130)  # la mascarilla: unidades por píxel, su centro y dónde va
# La ráfaga se agranda y sale del centro del cuerpo: a la escala de la mascarilla caería sobre los ojos
ESCALA_RAFAGA, CENTRO_RAFAGA, CUERPO = 0.255, (512, 540), (118, 106)
TINTA = 14  # contorno reforzado
# Las burbujas de los costados (x, y, radio): se quedan; las asas y las dos sueltas de abajo, no
BURBUJAS = ((213, 481, 31), (269, 549, 55), (814, 469, 30), (759, 538, 62))

HUECOS = ((240, 455), (773, 459), (830, 511), (199, 524))  # el fondo que se ve por dentro de las asas


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def guardar(nombre, color, alfa, origen, escala, sitio):
    x, y, w, h = cv2.boundingRect((alfa > 8).astype(np.uint8))
    f = os.path.join(RAIZ, 'img/accesorios', nombre + '.webp')
    cv2.imwrite(f, np.dstack([color, alfa]).astype(np.uint8)[y : y + h, x : x + w], [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'  {nombre}.webp {w}x{h} {os.path.getsize(f) / 1024:.1f} KB')
    caja = (sitio[0] + (x - origen[0]) * escala, sitio[1] + (y - origen[1]) * escala, w * escala, h * escala)
    return [round(float(v), 2) for v in caja]


def suave(m):
    return cv2.GaussianBlur(m * 255, (3, 3), 0)


def mascarilla(im):
    fuera = np.zeros((im.shape[0] + 2, im.shape[1] + 2), np.uint8)
    for p in ((0, 0), *HUECOS):
        cv2.floodFill(im.copy(), fuera, p, 0, (12,) * 3, (12,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (1 << 8))
    m = cv2.erode(1 - fuera[1:-1, 1:-1], np.ones((5, 5), np.uint8))
    queda = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))  # sin las asas
    queda[:, :255] = queda[:, 770:] = 0
    queda[480:, 285:740] = 1
    for x, y, r in BURBUJAS:
        cv2.circle(queda, (x, y), r, 1, -1)
    m &= queda
    ancho = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    dentro = cv2.GaussianBlur(m.astype(np.float32), (3, 3), 0)[..., None]
    return im * dentro + TINTA * (1 - dentro), suave(ancho)


def rafaga(im):
    """Burbujas, estrellas y rayitas sueltas de arriba. Las burbujas de la derecha no: se confundirían con las de la
    mochila, que indican la salud."""
    m = ((cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 1] > 45) | (im.max(2) < 215)).astype(np.uint8)
    n, grupo, datos, centros = cv2.connectedComponentsWithStats(m)
    r = np.zeros_like(m)
    for i in range(1, n):
        (_, _, w, h, area), (cx, cy) = datos[i], centros[i]
        redonda = w > 25 and abs(int(w) - int(h)) < 6 and area > 0.55 * w * h  # las estrellas, no
        amarilla = area < 1400 and im[int(cy), int(cx), 0] < 200
        if not (50 < area and w < 200 and cy < 430 and (cx < 600 or (cx < 740 and amarilla))):
            continue
        r[grupo == i] = 1
        if redonda:
            cv2.fillPoly(r, [cv2.convexHull(np.argwhere(grupo == i)[:, ::-1].astype(np.int32))], 1)
    return suave(cv2.erode(r, np.ones((3, 3), np.uint8)))


if __name__ == '__main__':
    cajas = {}
    for nombre in ('celeste', 'gris'):
        capas = mascarilla(leer(nombre))
        cajas['IMG'] = guardar('mascarilla-' + nombre, *capas, CENTRO, ESCALA, SITIO)
    for i in (1, 2, 3, 4):
        cuadro = leer(f'secuencia-{i}')
        alfa = rafaga(cuadro)
        if i == 2:
            alfa[:, :180] = 0  # la burbuja gris que se va: un Hemi sano no suelta CO₂
        cajas[f'RAFAGA_{i}'] = guardar(f'mascarilla-rafaga-{i}', cuadro, alfa, CENTRO_RAFAGA, ESCALA_RAFAGA, CUERPO)
    for nombre, caja in cajas.items():
        print(f'BURBUJAS_{nombre} = {caja}')
