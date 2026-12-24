# Recorta la pulsera de hierro para la muñeca de Hemi: de la ilustración de Jorge salen la bola «Fe», las dos bolas
# de al lado y su barrita de plata, más juntas que en el dibujo (la muñeca es angosta), y una molécula suelta.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/pulseras.py
# Imprime PULSERA_IMG = { nombre: [x, y, ancho, alto] } para js/mascota.js: el (0, 0) es la muñeca.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
PX = 10  # píxeles por unidad de Hemi en la imagen que sale
ESCALA = 0.06  # unidades de Hemi por píxel de la ilustración: la bola «Fe» mide 12


def sin_verde(im):
    """BGRA con el color multiplicado por su alfa. El fondo es verde liso: el alfa sale de cuánto verde sobra."""
    b, g, r = [im[..., i].astype(np.float32) for i in range(3)]
    sobra = g - np.maximum(r, b)
    fondo = np.median(sobra[:40])
    alfa = np.clip((0.82 - sobra / fondo) / 0.7, 0, 1)
    limpio = np.dstack([b, np.minimum(g, np.maximum(r, b)), r])  # sin reflejo verde en el borde
    return np.dstack([limpio * alfa[..., None], alfa * 255])


def poner(lienzo, pieza, x, y):
    """Encima, con alfa ya multiplicado."""
    h, w = pieza.shape[:2]
    zona = lienzo[y : y + h, x : x + w]
    zona[:] = pieza + zona * (1 - pieza[..., 3:] / 255)


def bola(im, cx, cy, r):
    y, x = np.mgrid[: im.shape[0], : im.shape[1]]
    d = np.hypot(x - cx, y - cy)
    return (im * np.clip(r - d + 0.5, 0, 1)[..., None])[cy - r - 1 : cy + r + 2, cx - r - 1 : cx + r + 2]


def guardar(nombre, im, centro):
    x, y, w, h = cv2.boundingRect((im[..., 3] > 8).astype(np.uint8))
    im = im[y : y + h, x : x + w]
    caja = [(x - centro[0]) * ESCALA, (y - centro[1]) * ESCALA, w * ESCALA, h * ESCALA]
    p = cv2.resize(im, (round(caja[2] * PX), round(caja[3] * PX)), interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, 'img/accesorios', nombre + '.webp')
    cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
    print(f"  '{nombre}': {[round(v, 2) for v in caja]}, // {os.path.getsize(f) / 1024:.1f} KB")


if __name__ == '__main__':
    im = sin_verde(cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/pulseras-hierro/pulsera.webp')))
    fe = bola(im, 512, 657, 103)
    # Una bola entera: a la de la izquierda la barrita le tapa el lado derecho y a la de la derecha, el izquierdo
    sana, otra = bola(im, 256, 610, 74), bola(im, 768, 610, 74)
    sana[:, 75:] = otra[:, 75:]
    lienzo = np.zeros((400, 700, 4), np.float32)
    cx, cy = 350, 230
    # Pulsera: barritas pegadas a la «Fe», como en la ilustración, y las bolas 66 px más cerca
    poner(lienzo, im[590:690, 335:411].copy(), cx - 177, cy - 67)
    poner(lienzo, im[590:690, 613:689].copy(), cx + 101, cy - 67)
    for lado in (-1, 1):
        poner(lienzo, sana, cx + lado * 190 - 75, cy - 48 - 75)
    print('PULSERA_IMG')
    guardar('pulsera', lienzo, (cx, cy))
    # La «Fe» va aparte: queda derecha aunque la mano gire
    lienzo = np.zeros((230, 230, 4), np.float32)
    poner(lienzo, fe, 10, 10)
    guardar('pulsera-fe', lienzo, (114, 114))
    # Molécula suelta: dos bolas y su barrita
    lienzo = np.zeros((300, 500, 4), np.float32)
    poner(lienzo, im[590:690, 325:401].copy(), 205, 100)
    poner(lienzo, sana, 90, 60)
    poner(lienzo, sana, 270, 85)
    guardar('molecula-hierro', lienzo, (255, 148))
