# Recorta los lentes de profesor de anatomía. El cristal ya viene semitransparente en el dibujo de Jorge.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/lentes_profesor.py
# Imprime PROFESOR_IMG = [x, y, ancho, alto] para js/mascota.js, en unidades de Hemi.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
ESCALA, PX = 0.122, 8  # unidades de Hemi por píxel del dibujo; píxeles por unidad en la imagen que sale
PUENTE, SITIO = (512, 434), (118, 95)  # borde de arriba del marco, al centro: en el dibujo y en Hemi

if __name__ == '__main__':
    im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/lentes-profesor/lentes.webp'), cv2.IMREAD_UNCHANGED)
    x, y, w, h = cv2.boundingRect((im[..., 3] > 8).astype(np.uint8))
    im = im[y : y + h, x : x + w].astype(np.float32)
    # Con el color multiplicado por su alfa, para que lo transparente no manche el borde
    im[..., :3] *= im[..., 3:] / 255
    p = cv2.resize(im, (round(w * ESCALA * PX), round(h * ESCALA * PX)), interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, 'img/accesorios/lentes-profesor.webp')
    cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    caja = [SITIO[0] + (x - PUENTE[0]) * ESCALA, SITIO[1] + (y - PUENTE[1]) * ESCALA, w * ESCALA, h * ESCALA]
    print([round(v, 2) for v in caja], f'{os.path.getsize(f) / 1024:.1f} KB')
