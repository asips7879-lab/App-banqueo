# Recorta el bigote de morsa sabia (caído y levantado) y el soplido.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/morsa.py
# Imprime las cajas [x, y, ancho, alto] de MORSA_IMG para js/mascota.js, en unidades de Hemi: el bigote, desde su centro
# (solo la mitad izquierda, con la raya del medio: la otra es su reflejo); el soplido, desde su centro.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
PX = 5  # píxeles por unidad de Hemi
# archivo, dibujo, escala, punto del dibujo que cae en el origen y hasta qué columna llega
PIEZAS = (('morsa', 'caido', 0.0988, (512, 433), 521), ('morsa-alto', 'alto', 0.0988, (512, 433), 521),
          ('morsa-soplo', 'soplo', 0.0798, (512, 512), 1024))

for n, dibujo, k, (ox, oy), hasta in PIEZAS:
    im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/bigote-morsa', dibujo + '.webp'), cv2.IMREAD_UNCHANGED)
    im = im[:, :hasta].astype(np.float32)
    im[..., :3] *= im[..., 3:] / 255
    x, y, w, h = cv2.boundingRect((im[..., 3] > 8).astype(np.uint8))
    p = cv2.resize(im[y:y + h, x:x + w], None, fx=k * PX, fy=k * PX, interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, 'img/accesorios', n + '.webp')
    cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(n, [round(float(v) * k, 2) for v in (x - ox, y - oy, w, h)], p.shape[1::-1], os.path.getsize(f) // 1024, 'KB')
