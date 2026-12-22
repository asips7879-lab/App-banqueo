# Recorta el martillo de reflejos en capas: martillo, chispas de alrededor y estrella del golpe.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/martillo.py
# Imprime MARTILLO_IMG, MARTILLO_CHISPAS y MARTILLO_ESTRELLA = [x, y, ancho, alto] para js/mascota.js, en unidades de
# Hemi: el martillo y las chispas, desde el punto por donde lo agarra; la estrella, desde su centro.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/martillo-reflejos')
ESCALA, ESCALA_ESTRELLA = 0.122, 0.3  # unidades de Hemi por píxel del dibujo
AGARRE, GOLPE = (547, 668), (196, 378)
TINTA, BORDE = (16, 14, 14), 7  # contorno reforzado (BGR y píxeles): el del dibujo queda fino al lado del de Hemi


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def guardar(nombre, color, alfa, origen, escala):
    x, y, w, h = cv2.boundingRect((alfa > 8).astype(np.uint8))
    f = os.path.join(RAIZ, 'img/accesorios', nombre + '.webp')
    cv2.imwrite(f, np.dstack([color, alfa]).astype(np.uint8)[y : y + h, x : x + w], [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'  {nombre}.webp {w}x{h} {os.path.getsize(f) / 1024:.1f} KB')
    return [round(float(v) * escala, 2) for v in (x - origen[0], y - origen[1], w, h)]


def suave(m):
    return cv2.GaussianBlur(m * 255, (3, 3), 0)


def martillo(im):
    """Todo lo que no es el fondo blanco de afuera, con el contorno reforzado."""
    fuera = np.zeros((im.shape[0] + 2, im.shape[1] + 2), np.uint8)
    cv2.floodFill(im.copy(), fuera, (0, 0), 0, (12,) * 3, (12,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (1 << 8))
    m = cv2.erode(1 - fuera[1:-1, 1:-1], np.ones((7, 7), np.uint8))
    ancho = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * BORDE + 1,) * 2))
    dentro = cv2.GaussianBlur(m.astype(np.float32), (3, 3), 0)[..., None]
    return im * dentro + np.array(TINTA) * (1 - dentro), suave(ancho)


def chispas(im):
    """Las piezas sueltas y de color de alrededor: ni el martillo ni el resplandor pálido del fondo."""
    m = ((cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 1] > 70) | (im.max(2) < 140)).astype(np.uint8)
    n, grupo, datos, _ = cv2.connectedComponentsWithStats(m)
    grande = 1 + np.argmax(datos[1:, cv2.CC_STAT_AREA])
    sueltas = [i for i in range(1, n) if i != grande and datos[i, cv2.CC_STAT_AREA] > 40]
    return suave(cv2.morphologyEx(np.isin(grupo, sueltas).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)))


if __name__ == '__main__':
    entero = guardar('martillo', *martillo(leer('martillo')), AGARRE, ESCALA)
    cuadro = leer('secuencia-3')
    brillo = guardar('martillo-chispas', cuadro, chispas(cuadro), AGARRE, ESCALA)
    # La estrella toca el martillo: se recorta por su forma, de ocho puntas
    cuadro = leer('secuencia-2')
    forma = np.zeros(cuadro.shape[:2], np.uint8)
    radios = [(41 if i % 2 == 0 else 19, np.pi * i / 8) for i in range(16)]
    cv2.fillPoly(forma, [np.int32([(GOLPE[0] + r * np.cos(t), GOLPE[1] + r * np.sin(t)) for r, t in radios])], 1)
    estrella = guardar('martillo-estrella', cuadro, suave(forma), GOLPE, ESCALA_ESTRELLA)
    print(f'MARTILLO_IMG = {entero}; MARTILLO_CHISPAS = {brillo}; MARTILLO_ESTRELLA = {estrella}')
