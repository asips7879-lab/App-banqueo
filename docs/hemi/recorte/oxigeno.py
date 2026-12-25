# Achica las cuatro burbujas de la estela de oxígeno: feliz, traviesa, asustada y la que revienta.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/oxigeno.py
# Las cuatro conservan su lienzo de 1024 × 1024, con la burbuja al centro: así cambian de cara sin moverse. La feliz mide 766
# píxeles de ancho; de ahí sale OXIGENO_IMG (js/mascota.js), en diámetros: 1024 / 766 = 1,337.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))

for n in ('feliz', 'traviesa', 'asustada', 'pop'):
    im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/estela-oxigeno', n + '.webp'), cv2.IMREAD_UNCHANGED)
    im = im.astype(np.float32)
    im[..., :3] *= im[..., 3:] / 255
    p = cv2.resize(im, (256, 256), interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, 'img/accesorios', f'oxigeno-{n}.webp')
    cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
    print(n, os.path.getsize(f) // 1024, 'KB')
