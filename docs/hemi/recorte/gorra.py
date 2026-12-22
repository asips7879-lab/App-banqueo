# Recorta la gorra «Modo Maratón»: los cuatro momentos del giro y lo que salta con el «clic».
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/gorra.py
# Imprime GORRA_IMG = { nombre: [x, y, ancho, alto] } para js/mascota.js, en unidades de Hemi y en su sitio.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/gorra-maraton')
ESCALA, CENTRO = 0.15, 114.5  # unidades de Hemi por píxel del dibujo; dónde queda, en Hemi, el medio de la gorra
BORDE = 5  # píxeles de contorno que se agregan: el del dibujo queda fino al lado del de Hemi
# Dibujo y altura, en Hemi, del píxel 628 (el filo de atrás). Con la visera atrás baja, para que por la abertura se
# vea la cabeza.
CUADROS = {
    'adelante': ('adelante', 45.5),
    'lado': ('secuencia-1', 50),
    'casi': ('secuencia-2', 54),
    'atras': ('atras', 56.5),
}
ABAJO = 625  # lo que salta por debajo de la gorra caería en la cara de Hemi: no se usa


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'), cv2.IMREAD_UNCHANGED)  # traen su propia transparencia


def ovalo(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)


def solo_gorra(im):
    """Máscara de la gorra, sin las líneas de giro ni lo que salta."""
    m = cv2.morphologyEx((im[..., 3] > 200).astype(np.uint8), cv2.MORPH_OPEN, ovalo(8))
    _, grupo, datos, _ = cv2.connectedComponentsWithStats(m)
    return (grupo == 1 + datos[1:, cv2.CC_STAT_AREA].argmax()).astype(np.uint8)


def guardar(nombre, color, alfa, y0):
    x, y, w, h = cv2.boundingRect((alfa > 8).astype(np.uint8))
    f = os.path.join(RAIZ, 'img/accesorios', f'gorra-{nombre}.webp')
    cv2.imwrite(f, np.dstack([color, alfa]).astype(np.uint8)[y : y + h, x : x + w], [cv2.IMWRITE_WEBP_QUALITY, 90])
    caja = (CENTRO + (x - 512) * ESCALA, y0 + (y - 628) * ESCALA, w * ESCALA, h * ESCALA)
    print(f'  {nombre}: {[round(float(v), 2) for v in caja]}, // {os.path.getsize(f) / 1024:.1f} KB')


if __name__ == '__main__':
    print('GORRA_IMG')
    for nombre, (dibujo, y0) in CUADROS.items():
        im = leer(dibujo).astype(np.float32)
        a = im[..., 3:] / 255
        borde = cv2.GaussianBlur(cv2.dilate(solo_gorra(im), ovalo(BORDE)) * 255, (3, 3), 0)[..., None] / 255
        total = a + borde * (1 - a)
        color = (im[..., :3] * a + 14 * borde * (1 - a)) / np.maximum(total, 1e-3)
        guardar(nombre, color, total[..., 0] * 255, y0)
    for nombre, dibujo in (('clic', 'secuencia-3'), ('fiesta', 'secuencia-4')):
        im = leer(dibujo)
        m = (im[..., 3] > 200) & (cv2.dilate(solo_gorra(im), ovalo(6)) == 0)
        _, grupo, datos, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
        enteras = (datos[:, cv2.CC_STAT_AREA] > 150) & (datos[:, cv2.CC_STAT_TOP] + datos[:, cv2.CC_STAT_HEIGHT] < ABAJO)
        enteras[0] = False
        piezas = cv2.GaussianBlur(enteras[grupo].astype(np.uint8) * 255, (3, 3), 0)
        guardar(nombre, im[..., :3], np.minimum(piezas, im[..., 3]), CUADROS['atras'][1])
