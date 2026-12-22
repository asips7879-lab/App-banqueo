# Recorta la linterna de guardia nocturna: apagada, parpadeando, prendiendo y encendida, el haz, la polilla y la noche.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/guardia.py
# Imprime GUARDIA_IMG = { nombre: [x, y, ancho, alto] } para js/mascota.js, en unidades de Hemi y en su sitio.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/linterna-guardia')
# Unidades de Hemi por píxel, a lo ancho y a lo alto: el cuerpo de las referencias es un poco más angosto que el suyo
ESCALA_X, ESCALA_Y = 0.2413, 0.2237
MEDIO, FOCO = (584, 117.4), (548, 49)  # píxel del dibujo y dónde queda en Hemi; más arriba que en la referencia: cejas
BORDE = 2  # píxeles de contorno que se agregan: el del dibujo queda fino al lado del de Hemi
CUADROS = {'apagada': 'apagada', 'parpadeo': 'secuencia-1', 'prende': 'secuencia-2', 'encendida': 'encendida'}
POLILLA = (300, 400, 412, 495)  # x0, y0, x1, y1: dónde está en secuencia-3


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'), cv2.IMREAD_UNCHANGED)  # traen su propia transparencia


def ovalo(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)


def guardar(nombre, color, alfa):
    x, y, w, h = cv2.boundingRect((alfa > 4).astype(np.uint8))
    f = os.path.join(RAIZ, 'img/accesorios', f'guardia-{nombre}.webp')
    cv2.imwrite(f, np.dstack([color, alfa]).astype(np.uint8)[y : y + h, x : x + w], [cv2.IMWRITE_WEBP_QUALITY, 90])
    caja = (MEDIO[1] + (x - MEDIO[0]) * ESCALA_X, FOCO[1] + (y - FOCO[0]) * ESCALA_Y, w * ESCALA_X, h * ESCALA_Y)
    print(f'  {nombre}: {[round(float(v), 2) for v in caja]}, // {os.path.getsize(f) / 1024:.1f} KB')


if __name__ == '__main__':
    print('GUARDIA_IMG')
    linterna = (leer('apagada')[..., 3] > 128).astype(np.uint8)  # la misma silueta en todos los cuadros
    borde = cv2.GaussianBlur(cv2.dilate(linterna, ovalo(BORDE)) * 255, (3, 3), 0)[..., None] / 255
    for nombre, dibujo in CUADROS.items():
        im = leer(dibujo).astype(np.float32)
        a = im[..., 3:] / 255
        total = a + borde * (1 - a)
        guardar(nombre, (im[..., :3] * a + 14 * borde * (1 - a)) / np.maximum(total, 1e-3), total[..., 0] * 255)
    im = leer('haz')
    guardar('haz', im[..., :3], im[..., 3])
    im = leer('secuencia-3')
    m = (im[..., 3] > 230) & (cv2.dilate(linterna, ovalo(4)) == 0)
    _, grupo, datos, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    # Las piezas tienen contorno negro; los retazos del haz y de la estela de la polilla, no
    negro = np.bincount(grupo.ravel(), (im[..., :3].max(2) < 50).ravel(), minlength=len(datos)) > 20
    enteras = (datos[:, cv2.CC_STAT_AREA] > 90) & negro
    enteras[0] = False
    enteras &= datos[:, cv2.CC_STAT_LEFT] < 800  # la estrella y el punto de la derecha caen detrás de las burbujas
    x, y, w, h = datos[:, : cv2.CC_STAT_AREA].T
    polilla = enteras & (x > POLILLA[0]) & (y > POLILLA[1]) & (x + w < POLILLA[2]) & (y + h < POLILLA[3])
    for nombre, cuales in (('polilla', polilla), ('noche', enteras & ~polilla)):
        piezas = cv2.GaussianBlur(cuales[grupo].astype(np.uint8) * 255, (3, 3), 0)
        guardar(nombre, im[..., :3], np.minimum(piezas, im[..., 3]))
