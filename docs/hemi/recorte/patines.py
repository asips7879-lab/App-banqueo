# Recorta los patines de emergencia: el patín sin ruedas, la rueda y la estela.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/patines.py
# Imprime las cajas [x, y, ancho, alto] de PATINES_IMG para js/mascota.js: el patín, en coordenadas del zapato (el tobillo es
# el origen y la punta va hacia +x); la rueda, desde su centro; la estela, desde donde sale del cuerpo.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
PX = 6  # píxeles por unidad de Hemi
# archivo, dibujo, unidades por píxel, tamaño al que se pinta y punto del dibujo que cae en el origen. Los tres se voltean:
# Jorge dibujó el patín hacia la izquierda y la estela con las nubes a la izquierda
PIEZAS = (
    ('patin', 'patin', 0.069, 0.82, (755, 503)),
    ('patin-rueda', 'rueda', 7.45 / 445, 0.82, (512, 511)),
    ('patin-estela', 'estela', 0.125, 1, (943, 513)),
)

for n, dibujo, k, tam, (ox, oy) in PIEZAS:
    im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/patines', dibujo + '.webp'), cv2.IMREAD_UNCHANGED)
    im = im[:, ::-1].astype(np.float32)
    ox = im.shape[1] - ox
    im[..., :3] *= im[..., 3:] / 255
    x, y, w, h = cv2.boundingRect((im[..., 3] > 8).astype(np.uint8))
    p = cv2.resize(im[y:y + h, x:x + w], None, fx=k * tam * PX, fy=k * tam * PX, interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, 'img/accesorios', n + '.webp')
    cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
    print(n, [round(float(v) * k, 2) for v in (x - ox, y - oy, w, h)], p.shape[1::-1], os.path.getsize(f) // 1024, 'KB')
