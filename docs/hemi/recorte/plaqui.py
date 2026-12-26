# Plaqui va dibujada en vectores (js/plaqui.js); de la lámina solo sale el contorno de su cuerpo.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/plaqui.py
# Imprime PLAQUI_PUNTOS (js/plaqui.js): puntos del contorno, en píxeles de la lámina.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/plaqui/contenta.webp'), cv2.IMREAD_UNCHANGED).astype(int)
b, g, r = im[..., 0], im[..., 1], im[..., 2]
claro = ((r + g + b > 420) & (im[..., 3] > 200)).astype(np.uint8)  # el relleno, sin la línea morada
_, n, _, _ = cv2.connectedComponentsWithStats(claro, connectivity=4)
cuerpo = (n == n[620, 512]).astype(np.uint8)
cs, _ = cv2.findContours(cuerpo, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
lleno = cv2.drawContours(np.zeros_like(cuerpo), [max(cs, key=len)], -1, 1, -1)
lleno = cv2.dilate(lleno, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))  # al centro de la línea, de 17 px
c = max(cv2.findContours(lleno, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0].astype(float)
k = 15
suave = np.stack([np.convolve(np.r_[c[-k:, i], c[:, i], c[:k, i]], np.ones(9) / 9, 'same')[k:-k] for i in (0, 1)], 1)
N = 49
print('const PLAQUI_PUNTOS = [')
print('\n'.join(f'  [{x:.0f}, {y:.0f}],' for x, y in suave[np.linspace(0, len(suave), N, endpoint=False).astype(int)]))
print('];')
