# Separa en piezas el diploma de las ilustraciones de Jorge (fondo verde liso) para poder desplegarlo: el rollo sin su
# cinta, el lazo, la hoja sin sello, el rodillo de abajo y el sello.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/diploma.py
# Imprime DIPLOMA_IMG = { nombre: [x, y, ancho, alto] } para js/mascota.js: el (0, 0) es la palma.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
PX = 5  # píxeles por unidad de Hemi en la imagen que sale


def leer(nombre):
    """BGRA con el color multiplicado por su alfa, y dónde está lo que no es papel (cinta y sello) con su borde negro."""
    im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/diploma-enrollado', nombre + '.webp'))
    b, g, r = [im[..., i].astype(np.float32) for i in range(3)]
    sobra = g - np.maximum(r, b)
    alfa = np.clip((0.82 - sobra / np.median(sobra[:40])) / 0.7, 0, 1)
    limpio = np.dstack([b, np.minimum(g, np.maximum(r, b)), r])  # sin reflejo verde en el borde
    color = ((r - g > 80) | ((r > 190) & (b < 90))).astype(np.uint8)
    disco = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    color = cv2.morphologyEx(cv2.morphologyEx(color, cv2.MORPH_OPEN, disco(5)), cv2.MORPH_CLOSE, disco(15))
    adorno = cv2.GaussianBlur(cv2.dilate(color, disco(15)).astype(np.float32), (3, 3), 0)
    return np.dstack([limpio * alfa[..., None], alfa * 255]), adorno[..., None]


def guardar(nombre, im, palma, escala):
    x, y, w, h = cv2.boundingRect((im[..., 3] > 8).astype(np.uint8))
    caja = [(x - palma[0]) * escala, (y - palma[1]) * escala, w * escala, h * escala]
    p = cv2.resize(im[y : y + h, x : x + w], (round(caja[2] * PX), round(caja[3] * PX)), interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, 'img/accesorios', f'diploma-{nombre}.webp')
    cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'  {nombre}: {[round(v, 2) for v in caja]}, // {os.path.getsize(f) / 1024:.1f} KB')


if __name__ == '__main__':
    print('DIPLOMA_IMG')
    im, lazo = leer('enrollado')
    en = ((512, 725), 0.1)
    guardar('lazo', im * lazo, *en)
    # El papel que tapaba el lazo: de la fila de encima a la de debajo
    k = np.linspace(0, 1, 272)[:, None, None]
    im[424:696] = im[424] * (1 - k) + im[696] * k
    guardar('rollo', im, *en)

    im, sello = leer('abierto')
    en = ((556, 205), 0.105)
    guardar('sello', im * sello, *en)
    # Lo que tapaba el sello: de la columna de su izquierda a la de su derecha
    k = np.linspace(0, 1, 218)[None, :, None]
    im[612:930, 400:618] = im[612:930, 400:401] * (1 - k) + im[612:930, 617:618] * k
    hoja, rodillo = im.copy(), im.copy()
    hoja[790:] = 0
    rodillo[:768] = 0
    guardar('hoja', hoja, *en)
    guardar('rodillo', rodillo, *en)
