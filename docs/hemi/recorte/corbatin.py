# Recorta el corbatín de pediatra y lo que salta alrededor cuando gira (destellos, corazones y puntos).
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/corbatin.py
# Imprime CORBATIN_* = [x, y, ancho, alto] para js/mascota.js, en unidades de Hemi desde el centro del nudo.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/corbatin-pediatra')
ESCALA, PX = 0.0862, 6  # unidades de Hemi por píxel del dibujo; píxeles por unidad en la imagen que sale
CENTRO = (512, 512)  # centro del nudo en los dibujos
TINTA, BORDE = (14, 14, 14), 8  # contorno reforzado (BGR y píxeles): el del dibujo queda fino al lado del de Hemi
ANILLO = 355  # en la secuencia, de aquí para afuera ya no hay corbatín ni líneas de giro


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def suave(m):
    return cv2.GaussianBlur(m.astype(np.uint8) * 255, (3, 3), 0)


def guardar(nombre, im, alfa):
    x, y, w, h = cv2.boundingRect((alfa > 8).astype(np.uint8))
    a = alfa[y : y + h, x : x + w].astype(np.float32)[..., None] / 255
    # Con el color multiplicado por su alfa, para que el blanco del fondo no manche el borde
    tam = (round(w * ESCALA * PX), round(h * ESCALA * PX))
    p = cv2.resize(np.dstack([im[y : y + h, x : x + w] * a, a]), tam, interpolation=cv2.INTER_AREA)
    out = np.dstack([p[..., :3] / np.maximum(p[..., 3:], 1e-3), p[..., 3] * 255]).clip(0, 255).astype(np.uint8)
    f = os.path.join(RAIZ, 'img/accesorios', nombre + '.webp')
    cv2.imwrite(f, out, [cv2.IMWRITE_WEBP_QUALITY, 90])
    caja = ((x - CENTRO[0]) * ESCALA, (y - CENTRO[1]) * ESCALA, w * ESCALA, h * ESCALA)
    print(f'  {nombre}: {[round(float(v), 2) for v in caja]} {os.path.getsize(f) / 1024:.1f} KB')


if __name__ == '__main__':
    im = leer('corbatin')
    fuera = np.zeros((im.shape[0] + 2, im.shape[1] + 2), np.uint8)
    cv2.floodFill(im.copy(), fuera, (0, 0), 0, (12,) * 3, (12,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (1 << 8))
    m = cv2.erode(1 - fuera[1:-1, 1:-1], np.ones((7, 7), np.uint8))
    ancho = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * BORDE + 1,) * 2))
    dentro = cv2.GaussianBlur(m.astype(np.float32), (3, 3), 0)[..., None]
    guardar('corbatin', im * dentro + np.array(TINTA) * (1 - dentro), suave(ancho))

    im = leer('secuencia-3')
    y, x = np.indices(im.shape[:2])
    lejos = np.hypot(x - CENTRO[0], y - CENTRO[1]) > ANILLO
    color = (cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 1] > 60) | (im.max(2) < 140)
    piezas = np.zeros(im.shape[:2], np.uint8)
    for c in cv2.findContours((color & lejos).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]:
        if cv2.contourArea(c) > 100:
            cv2.fillPoly(piezas, [c], 1)
    guardar('corbatin-fiesta', im, suave(piezas))
