# Recorta los cuatro glóbulos del estampado del ambo «Circulación», uno por archivo, cada uno centrado y acostado.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/ambo_circulacion.py
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
LADO, PX = 420, 96  # caja alrededor de cada glóbulo y tamaño final (píxeles)
BORDE = 9  # cuánto se refuerza el contorno: en el ambo miden unas 11 unidades
TINTA = (43, 28, 26)  # contorno de Hemi (BGR)
GIROS = (0, -35, 0, -35)  # grados que está inclinado cada uno en el dibujo

im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/ambo-circulacion/globulos.webp'), cv2.IMREAD_UNCHANGED)
im = im.astype(np.float32)
im[..., :3] *= im[..., 3:] / 255  # con el color multiplicado por su alfa, para que el fondo no manche el borde
ancho = cv2.dilate(im[..., 3], cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * BORDE + 1,) * 2))[..., None]
im += np.array([*TINTA, 255], np.float32) * (ancho / 255) * (1 - im[..., 3:] / 255)
for i, giro in enumerate(GIROS):
    q = im[(i // 2) * 512 :][:512, (i % 2) * 512 :][:, :512]
    ys, xs = np.where(q[..., 3] > 40)
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    m = cv2.getRotationMatrix2D((cx, cy), giro, 1)
    m[:, 2] += (LADO / 2 - cx, LADO / 2 - cy)
    p = cv2.warpAffine(q, m, (LADO, LADO), flags=cv2.INTER_LINEAR)
    p = cv2.resize(p, (PX, PX), interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, f'img/accesorios/globulo-{i + 1}.webp')
    cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'globulo-{i + 1}.webp {os.path.getsize(f) / 1024:.1f} KB')
