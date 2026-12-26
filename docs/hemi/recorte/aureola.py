# Achica las cuatro piezas de la aureola de santo de guardia: el aro, el resplandor, el destello y la nota.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/aureola.py
# Todas conservan su lienzo cuadrado de 1024: así el aro y el resplandor, dibujados uno sobre el otro, encajan. El aro mide
# 814 píxeles de ancho y va de 105 unidades; de ahí sale AUREOLA_LADO (js/mascota.js): 1024 / 814 * 105 = 132.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))

for n, lado in (('aro', 512), ('resplandor', 256), ('destello', 128), ('nota', 128)):
    im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/aureola-santo', n + '.webp'), cv2.IMREAD_UNCHANGED)
    im = im.astype(np.float32)
    im[..., :3] *= im[..., 3:] / 255
    p = cv2.resize(im, (lado, lado), interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, 'img/accesorios', f'aureola-{n}.webp')
    cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
    print(n, os.path.getsize(f) // 1024, 'KB')
