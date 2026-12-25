# Recorta el monóculo del diagnóstico diferencial: el aro y la cadenita.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/monoculo.py
# Imprime las cajas [x, y, ancho, alto] de MONOCULO_IMG para js/mascota.js, en unidades de Hemi: el aro, desde el centro del
# cristal; la cadena, desde el eslabón que cuelga de la argolla.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
PX = 6  # píxeles por unidad de Hemi
# archivo, dibujo, escala y punto del dibujo que cae en el origen
PIEZAS = (('monoculo', 'aro', 0.0614, (512, 512)), ('monoculo-cadena', 'cadena', 0.055, (382, 88)))

for n, dibujo, k, (ox, oy) in PIEZAS:
    im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/monoculo', dibujo + '.webp'), cv2.IMREAD_UNCHANGED)
    im = im.astype(np.float32)
    im[..., :3] *= im[..., 3:] / 255
    x, y, w, h = cv2.boundingRect((im[..., 3] > 8).astype(np.uint8))
    p = cv2.resize(im[y:y + h, x:x + w], None, fx=k * PX, fy=k * PX, interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, 'img/accesorios', n + '.webp')
    cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(n, [round(float(v) * k, 2) for v in (x - ox, y - oy, w, h)], p.shape[1::-1], os.path.getsize(f) // 1024, 'KB')
