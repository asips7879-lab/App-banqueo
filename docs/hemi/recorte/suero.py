# Recorta el porta-suero compañero: soporte, bolsa, bolsa con carita, gota, rayitas del goteo rápido y corazones.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/suero.py
# Imprime SUERO_IMG = { nombre: [x, y, ancho, alto] } para js/mascota.js, en unidades de Hemi y en su sitio.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/porta-suero')
K = 0.208  # unidades de Hemi por píxel: el soporte queda apenas más alto que Hemi, como en hemi-quieto
PIE, EN_HEMI = (562, 930), (8, 207)  # las ruedas, en el dibujo y en Hemi; más cerca que en la referencia: celular
BOLSA = 392  # fila donde termina la bolsa y empieza la cámara de goteo
CAMARA = (402, 440, 446, 492)  # x0, y0, x1, y1: por donde cae la gota


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'), cv2.IMREAD_UNCHANGED)  # traen su propia transparencia


def guardar(nombre, im, alfa):
    x, y, w, h = cv2.boundingRect((alfa > 4).astype(np.uint8))
    f = os.path.join(RAIZ, 'img/accesorios', f'suero-{nombre}.webp')
    cv2.imwrite(f, np.dstack([im[..., :3], alfa])[y : y + h, x : x + w], [cv2.IMWRITE_WEBP_QUALITY, 90])
    caja = (EN_HEMI[0] + (x - PIE[0]) * K, EN_HEMI[1] + (y - PIE[1]) * K, w * K, h * K)
    print(f'  {nombre}: {[round(float(v), 2) for v in caja]}, // {os.path.getsize(f) / 1024:.1f} KB')


if __name__ == '__main__':
    print('SUERO_IMG')
    completo, bolsa, soporte = leer('completo'), leer('bolsa'), leer('soporte')
    guardar('soporte', soporte, soporte[..., 3])
    guardar('bolsa', bolsa, bolsa[..., 3])
    # La carita: solo la bolsa, sin la gota de la cámara ni el resplandor de alrededor
    feliz = leer('secuencia-3')
    a = bolsa[..., 3].copy()
    a[BOLSA:] = 0
    guardar('feliz', feliz, a)
    # La gota: lo que cambia dentro de la cámara al empezar a caer
    gota = leer('secuencia-1')
    x0, y0, x1, y1 = CAMARA
    m = np.zeros(a.shape, np.uint8)
    cambia = np.abs(gota[..., :3].astype(int) - completo[..., :3]).max(2) > 40
    m[y0:y1, x0:x1] = cambia[y0:y1, x0:x1]
    contorno, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = cv2.drawContours(np.zeros_like(m), [max(contorno, key=cv2.contourArea)], -1, 255, -1)
    guardar('gota', gota, cv2.GaussianBlur(m, (3, 3), 0))
    # Lo que la secuencia agrega alrededor del porta-suero
    fuera = cv2.dilate(completo[..., 3], np.ones((3, 3), np.uint8)) < 8
    for nombre, dibujo in (('rapido', leer('secuencia-2')), ('alegria', feliz)):
        fuerte = ((dibujo[..., 3] > 200) & fuera).astype(np.uint8)
        guardar(nombre, dibujo, np.where(cv2.dilate(fuerte, np.ones((3, 3), np.uint8)) > 0, dibujo[..., 3], 0) * fuera)
