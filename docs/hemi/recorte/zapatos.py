# Achica el zapato de graduación (el derecho: el otro es su espejo) a la medida del pie de Hemi.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/zapatos.py
# Imprime ZAPATO_IMG = [x, y, ancho, alto] para js/mascota.js, en coordenadas del zapato (enPies).
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
KX, KY = 0.043, 0.053  # unidades del zapato por píxel del dibujo: más corto y alto, como los de Hemi
PX = 6  # píxeles por unidad
CAJA = (50, 310, 975, 715)  # x0, y0, x1, y1
TOBILLO = (262, 545)  # donde entra la pierna
TINTA, BORDE = (43, 28, 26), 17  # contorno de Hemi (BGR) y cuánto se refuerza (píxeles)

im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/zapatos-graduacion/zapato.webp'), cv2.IMREAD_UNCHANGED)
im = im.astype(np.float32)
im[..., :3] *= im[..., 3:] / 255  # con el color multiplicado por su alfa, para que el fondo no manche el borde
ancho = cv2.dilate(im[..., 3], cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * BORDE + 1,) * 2))[..., None]
im += np.array([*TINTA, 255], np.float32) * (ancho / 255) * (1 - im[..., 3:] / 255)
x0, y0, x1, y1 = CAJA
w, h = (x1 - x0) * KX, (y1 - y0) * KY
p = cv2.resize(im[y0:y1, x0:x1], (round(w * PX), round(h * PX)), interpolation=cv2.INTER_AREA)
p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
f = os.path.join(RAIZ, 'img/accesorios/zapato-graduacion.webp')
cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
print(f'zapato-graduacion.webp {os.path.getsize(f) / 1024:.1f} KB')
print('ZAPATO_IMG =', [round(v, 2) for v in ((x0 - TOBILLO[0]) * KX, (y0 - TOBILLO[1]) * KY, w, h)])
