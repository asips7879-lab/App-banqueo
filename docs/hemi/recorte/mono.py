# Recorta el moño de concentración: atado, soltándose, suelto (delante y detrás de Hemi) y los brillos del final.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/mono.py
# Imprime MONO_IMG = { nombre: [x, y, ancho, alto] } para js/mascota.js, en unidades de Hemi y en su sitio.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/mono-concentracion')
# Unidades de Hemi por píxel, a lo ancho y a lo alto: el cuerpo de las referencias es un poco más angosto que el suyo
ESCALA_X, ESCALA_Y = 0.2655, 0.246
CENTRO, ARRIBA = 117.4, 39.4  # dónde quedan, en Hemi, la raya del medio y el píxel 300 (el filo de la cabeza)
BORDE = 3  # píxeles de contorno que se agregan: el del dibujo queda fino al lado del de Hemi
CUADROS = {
    'atado': 'atado',
    'afloja': 'secuencia-1',
    'cae': 'secuencia-2',
    'flequillo': 'suelto-adelante',
    'melena': 'suelto-atras',
}


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'), cv2.IMREAD_UNCHANGED)  # traen su propia transparencia


def ovalo(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)


def solo_pelo(im):
    """Máscara del pelo, sin las líneas de movimiento ni lo que salta."""
    m = cv2.morphologyEx((im[..., 3] > 200).astype(np.uint8), cv2.MORPH_OPEN, ovalo(8))
    _, grupo, datos, _ = cv2.connectedComponentsWithStats(m)
    return (grupo == 1 + datos[1:, cv2.CC_STAT_AREA].argmax()).astype(np.uint8)


def guardar(nombre, color, alfa):
    x, y, w, h = cv2.boundingRect((alfa > 8).astype(np.uint8))
    f = os.path.join(RAIZ, 'img/accesorios', f'mono-{nombre}.webp')
    cv2.imwrite(f, np.dstack([color, alfa]).astype(np.uint8)[y : y + h, x : x + w], [cv2.IMWRITE_WEBP_QUALITY, 90])
    caja = (CENTRO + (x - 512) * ESCALA_X, ARRIBA + (y - 300) * ESCALA_Y, w * ESCALA_X, h * ESCALA_Y)
    print(f'  {nombre}: {[round(float(v), 2) for v in caja]}, // {os.path.getsize(f) / 1024:.1f} KB')


if __name__ == '__main__':
    print('MONO_IMG')
    for nombre, dibujo in CUADROS.items():
        im = leer(dibujo).astype(np.float32)
        a = im[..., 3:] / 255
        borde = cv2.GaussianBlur(cv2.dilate(solo_pelo(im), ovalo(BORDE)) * 255, (3, 3), 0)[..., None] / 255
        total = a + borde * (1 - a)
        guardar(nombre, (im[..., :3] * a + 14 * borde * (1 - a)) / np.maximum(total, 1e-3), total[..., 0] * 255)
    im = leer('secuencia-3')
    m = (im[..., 3] > 200) & (cv2.dilate(solo_pelo(im), ovalo(4)) == 0)
    _, grupo, datos, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    enteras = datos[:, cv2.CC_STAT_AREA] > 150
    enteras[0] = False
    piezas = cv2.GaussianBlur(enteras[grupo].astype(np.uint8) * 255, (3, 3), 0)
    guardar('brillos', im[..., :3], np.minimum(piezas, im[..., 3]))
