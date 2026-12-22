# Recorta la historia clínica en capas: tablero, sello «APROBADO», lapicero y brillos.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/historia.py
# Imprime HISTORIA_IMG = [x, y, ancho, alto] para js/mascota.js, en píxeles del dibujo: js/mascota.js los pasa a escala.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/historia-clinica')
TINTA, BORDE = 14, 7  # contorno reforzado: el del dibujo queda fino al lado del de Hemi
ARGOLLA = (512, 184)  # el fondo que se ve por dentro de la argolla del clip
DERECHA = 700  # los brillos de este lado caerían sobre Hemi


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def suave(m):
    return cv2.GaussianBlur(m * 255, (3, 3), 0)


def guardar(nombre, color, alfa):
    x, y, w, h = cv2.boundingRect((alfa > 8).astype(np.uint8))
    f = os.path.join(RAIZ, 'img/accesorios', f'historia-{nombre}.webp')
    cv2.imwrite(f, np.dstack([color, alfa]).astype(np.uint8)[y : y + h, x : x + w], [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'  {nombre}: [{x}, {y}, {w}, {h}],  // {os.path.getsize(f) / 1024:.1f} KB')


def objeto(im, *huecos):
    """Todo lo que no es el fondo blanco de afuera, con el contorno reforzado."""
    fuera = np.zeros((im.shape[0] + 2, im.shape[1] + 2), np.uint8)
    for p in ((0, 0), *huecos):
        cv2.floodFill(im.copy(), fuera, p, 0, (12,) * 3, (12,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (1 << 8))
    m = cv2.erode(1 - fuera[1:-1, 1:-1], np.ones((5, 5), np.uint8))
    ancho = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * BORDE + 1,) * 2))
    dentro = cv2.GaussianBlur(m.astype(np.float32), (3, 3), 0)[..., None]
    return im * dentro + TINTA * (1 - dentro), suave(ancho)


def sello(sin, con):
    """El rectángulo girado que cambia entre el tablero sin sello y con sello."""
    cambia = np.argwhere(np.abs(sin.astype(int) - con).max(2) > 40)[:, ::-1]
    m = np.zeros(sin.shape[:2], np.uint8)
    cv2.fillPoly(m, [cv2.convexHull(cambia.astype(np.int32))], 1)
    return suave(m)


def brillos(im, tablero):
    """Las estrellas, rayitas y puntos de alrededor, sin el resplandor pálido ni los del lado de Hemi."""
    m = (cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 1] > 75) & (cv2.dilate(tablero, np.ones((9, 9), np.uint8)) == 0)
    n, grupo, datos, centros = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    queda = [i for i in range(1, n) if datos[i, cv2.CC_STAT_AREA] > 60 and centros[i][0] < DERECHA]
    return suave(cv2.morphologyEx(np.isin(grupo, queda).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)))


if __name__ == '__main__':
    color, alfa = objeto(leer('tablero'), ARGOLLA)
    print('HISTORIA_IMG:')
    guardar('tablero', color, alfa)
    guardar('sello', leer('sello'), sello(leer('tablero'), leer('sello')))
    guardar('lapicero', *objeto(leer('lapicero')))
    guardar('brillos', leer('brillos'), brillos(leer('brillos'), alfa))
