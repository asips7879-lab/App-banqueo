# Recorta el sombrero de chalán: de frente (puesto y en la venia), inclinado (en alto) y de perfil.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/chalan.py
# Imprime CHALAN_IMG = { nombre: [x, y, ancho, alto] } para js/mascota.js, en unidades de Hemi.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
PX = 5  # píxeles por unidad de Hemi en la imagen que sale
# nombre: (dibujo, unidades por píxel, dónde queda en Hemi el centro del recorte). Al centro de la cabeza y justo sobre las cejas
CUADROS = {
    'puesto': ('sombrero', 0.1445, (118, 41.4)),
    'alto': ('inclinado', 0.1235, (30, 20)),
    'perfil': ('perfil', 0.1445, (107, 43)),
}

if __name__ == '__main__':
    print('CHALAN_IMG')
    for nombre, (dibujo, escala, (cx, cy)) in CUADROS.items():
        ref = os.path.join(RAIZ, 'docs/hemi/referencias/sombrero-chalan', dibujo + '.webp')
        im = cv2.imread(ref, cv2.IMREAD_UNCHANGED)  # trae su propia transparencia
        x, y, w, h = cv2.boundingRect((im[..., 3] > 8).astype(np.uint8))
        im = im[y : y + h, x : x + w].astype(np.float32)
        # Con el color multiplicado por su alfa, para que lo transparente no manche el borde
        im[..., :3] *= im[..., 3:] / 255
        w, h = w * escala, h * escala
        p = cv2.resize(im, (round(w * PX), round(h * PX)), interpolation=cv2.INTER_AREA)
        p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
        f = os.path.join(RAIZ, 'img/accesorios', f'chalan-{nombre}.webp')
        cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
        caja = [cx - w / 2, cy - h / 2, w, h]
        print(f'  {nombre}: {[round(v, 2) for v in caja]}, // {os.path.getsize(f) / 1024:.1f} KB')
