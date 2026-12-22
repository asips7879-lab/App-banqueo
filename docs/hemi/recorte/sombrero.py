# Recorta el sombrero de SERUMS: sombrero, mariposa (alas abiertas y cerradas) y las chispas de dos cuadros.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/sombrero.py
# Imprime SERUMS_* = [x, y, ancho, alto] para js/mascota.js, en unidades de Hemi: el sombrero y las chispas, en su sitio;
# las mariposas, desde el centro de su cuerpo.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/sombrero-serums')
ESCALA, ESCALA_MARIPOSA = 0.149, 0.05  # unidades de Hemi por píxel del dibujo
ESCALA_CUADRO = ESCALA / 0.926  # en la secuencia, el sombrero está al 92,6 % de su tamaño
SITIO = (113, 56)  # dónde queda, en Hemi, el centro de abajo del ala
TINTA = (14, 14, 14)  # contorno reforzado (BGR): el del dibujo queda fino al lado del de Hemi


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def guardar(nombre, color, alfa, origen, escala, sitio=(0, 0)):
    x, y, w, h = cv2.boundingRect((alfa > 8).astype(np.uint8))
    f = os.path.join(RAIZ, 'img/accesorios', nombre + '.webp')
    cv2.imwrite(f, np.dstack([color, alfa]).astype(np.uint8)[y : y + h, x : x + w], [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'  {nombre}.webp {w}x{h} {os.path.getsize(f) / 1024:.1f} KB')
    caja = (sitio[0] + (x - origen[0]) * escala, sitio[1] + (y - origen[1]) * escala, w * escala, h * escala)
    return [round(float(v), 2) for v in caja]


def suave(m):
    return cv2.GaussianBlur(m * 255, (3, 3), 0)


def figura(im, borde):
    """Todo lo que no es el fondo blanco de afuera, con el contorno reforzado."""
    fuera = np.zeros((im.shape[0] + 2, im.shape[1] + 2), np.uint8)
    cv2.floodFill(im.copy(), fuera, (0, 0), 0, (12,) * 3, (12,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (1 << 8))
    m = cv2.erode(1 - fuera[1:-1, 1:-1], np.ones((7, 7), np.uint8))
    ancho = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * borde + 1,) * 2))
    dentro = cv2.GaussianBlur(m.astype(np.float32), (3, 3), 0)[..., None]
    return im * dentro + np.array(TINTA) * (1 - dentro), suave(ancho)


def chispas(im):
    """Las piezas chicas y de color de alrededor: ni el sombrero, ni su pin, ni la mariposa, ni el resplandor pálido."""
    m = ((cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 1] > 60) | (im.max(2) < 140)).astype(np.uint8)
    n, grupo, datos, _ = cv2.connectedComponentsWithStats(m)
    sueltas = [i for i in range(1, n) if 40 < datos[i, cv2.CC_STAT_AREA] < 2000 and datos[i, cv2.CC_STAT_TOP] < 560]
    return suave(cv2.morphologyEx(np.isin(grupo, sueltas).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)))


if __name__ == '__main__':
    cajas = {'IMG': guardar('sombrero-serums', *figura(leer('sombrero'), 6), (512, 717), ESCALA, SITIO)}
    for nombre, centro in (('abierta', (512, 520)), ('cerrada', (470, 520))):
        capas = figura(leer('mariposa-' + nombre), 7)
        cajas[nombre.upper()] = guardar('mariposa-' + nombre, *capas, centro, ESCALA_MARIPOSA)
    for i in (1, 2):
        cuadro = leer(f'secuencia-{i + 1}')
        cajas[f'CHISPAS_{i}'] = guardar(
            f'sombrero-chispas-{i}', cuadro, chispas(cuadro), (512, 775), ESCALA_CUADRO, SITIO
        )
    for nombre, caja in cajas.items():
        print(f'SERUMS_{nombre} = {caja}')
