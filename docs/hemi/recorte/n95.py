# Recorta la N95 de batalla: puesta, colgando de la mano y la marca que deja en la piel.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/n95.py
# Imprime las cajas [x, y, ancho, alto] de N95_IMG para js/mascota.js, en unidades de Hemi: la puesta y la marca, desde el
# centro de la mascarilla (comparten medidas, así la marca cae justo en su borde); la que cuelga, desde donde la agarra.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
PX = 5  # píxeles por unidad de Hemi
LINEA = (26, 28, 43)  # el contorno de Hemi (BGR)
# Escala, punto del dibujo que cae en el origen y cuánto engrosar el contorno, para que se vea en chico (píxeles)
PIEZAS = {'n95': (0.1087, (512, 508), 7), 'n95-mano': (0.092, (480, 150), 9), 'n95-marca': (0.1087, (512, 508), 0)}

for n, (k, (ox, oy), grosor) in PIEZAS.items():
    im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/n95', n + '.webp'), cv2.IMREAD_UNCHANGED).astype(np.float32)
    im[..., :3] *= im[..., 3:] / 255
    if grosor:
        borde = cv2.dilate(im[..., 3], cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * grosor + 1,) * 2))[..., None]
        im += np.array([*LINEA, 255], np.float32) * (borde / 255) * (1 - im[..., 3:] / 255)
    x, y, w, h = cv2.boundingRect((im[..., 3] > 8).astype(np.uint8))
    p = cv2.resize(im[y:y + h, x:x + w], None, fx=k * PX, fy=k * PX, interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, 'img/accesorios', n + '.webp')
    cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(n, [round(float(v) * k, 2) for v in (x - ox, y - oy, w, h)], p.shape[1::-1], os.path.getsize(f) // 1024, 'KB')
