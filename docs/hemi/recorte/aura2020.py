# Saca la llama del Aura de 20/20, sin el resplandor ni los destellos (esos los pone js/mascota.js, para que se muevan).
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/aura2020.py
# Imprime AURA20_IMG = [x, y, ancho, alto] para js/mascota.js.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
E = 0.28  # unidades por píxel: en hemi.webp el cuerpo mide 500 px de ancho y en la app 140
TINTA = np.array([18, 16, 32], np.float32)  # contorno del dibujo (BGR)
BORDE = 13  # grosor del contorno, en píxeles

im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/aura-2020/aura.webp'), cv2.IMREAD_UNCHANGED)
# por dentro: lo claro que se alcanza desde el centro sin cruzar el contorno
claro = ((im[..., :3].max(2) > 140) & (im[..., 3] > 250)).astype(np.uint8)
_, zonas = cv2.connectedComponents(claro, connectivity=4)
dentro = (zonas == zonas[560, 512]).astype(np.uint8)
lejos = cv2.distanceTransform(1 - dentro, cv2.DIST_L2, 5)[..., None]
# el contorno se vuelve a trazar: algunos destellos lo tocan
bgr = np.where(lejos > 2, TINTA, im[..., :3].astype(np.float32))
alfa = np.clip(BORDE + 0.5 - lejos, 0, 1) * 255
ys, xs = np.nonzero(alfa[..., 0])
x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
f = os.path.join(RAIZ, 'img/accesorios/aura2020.webp')
cv2.imwrite(f, np.dstack([bgr, alfa])[y0:y1, x0:x1].astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
print(f'aura2020.webp {os.path.getsize(f) / 1024:.1f} KB')
# el centro del cuerpo de hemi.webp, (512, 512), va en el de la app, (118, 106)
print('AURA20_IMG =', [round(float(v), 2) for v in (118 + (x0 - 512) * E, 106 + (y0 - 512) * E, (x1 - x0) * E, (y1 - y0) * E)])
