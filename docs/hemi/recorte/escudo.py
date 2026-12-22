# Recorta el escudo de ferritina (vista 3/4) y lleva las 4 escenas del logro al mismo lienzo 9:16. Herramienta de
# desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/escudo.py
# Imprime ESCUDO_IMG = [x, y, ancho, alto] (unidades de Hemi) para js/mascota.js.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/escudo-ferritina')
ALTO = 84  # alto del escudo en Hemi
CENTRO = (33, 124)  # centro del escudo en Hemi
PX = 5  # píxeles por unidad
LIENZO = (1500, 2667)  # de las escenas, antes de achicar a 720 x 1280
# Por escena: escala y corrimiento, para que el cuerpo mida parecido y los pies queden a la misma altura
ESCENAS = {1: (1.15, -340, 880), 2: (1, 0, 500), 3: (1, 0, 500), 4: (1, 0, 500)}


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def guardar(rel, im, calidad):
    out = os.path.join(RAIZ, rel)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    cv2.imwrite(out, im, [cv2.IMWRITE_WEBP_QUALITY, calidad])
    print(f'  {rel} {os.path.getsize(out) // 1024} KB')


def escudo():
    im = leer('tres-cuartos')
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    # Verde azulado (cara, canto y contorno); la sombra del piso y la etiqueta no lo son. El escudo es convexo.
    m = ((hsv[..., 0] > 80) & (hsv[..., 0] < 105) & (hsv[..., 1] > 70)).astype(np.uint8)
    _, grupo, datos, _ = cv2.connectedComponentsWithStats(m)
    ys, xs = np.nonzero(grupo == 1 + np.argmax(datos[1:, cv2.CC_STAT_AREA]))
    a = np.zeros(m.shape, np.uint8)
    cv2.fillPoly(a, [cv2.convexHull(np.stack([xs, ys], 1).astype(np.int32))], 255)
    a = cv2.erode(a, np.ones((5, 5), np.uint8))  # fuera el borde mezclado con el blanco
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    ancho = ALTO * (x1 - x0) / (y1 - y0)
    tam = (round(ancho * PX), ALTO * PX)
    out = np.dstack([im, a])[y0:y1, x0:x1]
    # El blanco de fuera se cambia por la línea oscura: al achicar no deja halo
    out[out[..., 3] == 0, :3] = (68, 52, 18)
    guardar('img/accesorios/escudo-ferritina.webp', cv2.resize(out, tam, interpolation=cv2.INTER_AREA), 90)
    print(f'ESCUDO_IMG = [{CENTRO[0] - ancho / 2:.1f}, {CENTRO[1] - ALTO / 2:.1f}, {ancho:.1f}, {ALTO}]')


def escenas():
    for n, (e, dx, dy) in ESCENAS.items():
        im = cv2.warpAffine(leer(f'escena-{n}'), np.float32([[e, 0, dx], [0, e, dy]]), LIENZO,
                            flags=cv2.INTER_AREA, borderValue=(255, 255, 255))
        im[im.min(2) > 247] = 255  # el ruido casi blanco del fondo
        guardar(f'img/logros/escudo-ferritina-{n}.webp', cv2.resize(im, (720, 1280), interpolation=cv2.INTER_AREA), 88)


if __name__ == '__main__':
    escudo()
    escenas()
