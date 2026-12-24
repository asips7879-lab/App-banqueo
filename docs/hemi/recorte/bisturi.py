# Recorta el bisturí dorado de la ilustración de Jorge (fondo verde liso).
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/bisturi.py
# Imprime BISTURI_IMG = [x, y, ancho, alto] para js/mascota.js: el (0, 0) es la palma, donde lo agarra en las láminas.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
PX = 6  # píxeles por unidad de Hemi en la imagen que sale
ESCALA = 0.1  # unidades de Hemi por píxel de la ilustración: el bisturí mide 90
PALMA = (512, 604)

if __name__ == '__main__':
    im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/bisturi-dorado/bisturi.webp'))
    b, g, r = [im[..., i].astype(np.float32) for i in range(3)]
    sobra = g - np.maximum(r, b)
    alfa = np.clip((0.82 - sobra / np.median(sobra[:40])) / 0.7, 0, 1)
    pieza = np.dstack([b, np.minimum(g, np.maximum(r, b)), r, alfa * 255])  # sin reflejo verde en el borde
    pieza[..., :3] *= alfa[..., None]
    x, y, w, h = cv2.boundingRect((alfa > 0.03).astype(np.uint8))
    caja = [(x - PALMA[0]) * ESCALA, (y - PALMA[1]) * ESCALA, w * ESCALA, h * ESCALA]
    p = cv2.resize(pieza[y : y + h, x : x + w], (round(caja[2] * PX), round(caja[3] * PX)), interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, 'img/accesorios/bisturi.webp')
    cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
    print(f'BISTURI_IMG = {[round(v, 2) for v in caja]} // {os.path.getsize(f) / 1024:.1f} KB')
