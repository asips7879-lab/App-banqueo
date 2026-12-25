# Parte el estetoscopio dorado en dos piezas: el tubo (sin su campana) y la campana grande, que late y Hemi toma con la mano.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/estetoscopio.py
# Imprime ESTETO_TUBO y ESTETO_CAMPANA = [x, y, ancho, alto] para js/mascota.js (la campana, desde su centro).
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/estetoscopio-dorado')
PX = 6  # píxeles por unidad
TINTA = (18, 16, 32)  # contorno del dibujo (BGR)


def guardar(archivo, nombre, caja, borde, kx, ky, centro, quita):
    im = cv2.imread(os.path.join(REF, archivo + '.webp'), cv2.IMREAD_UNCHANGED).astype(np.float32)
    quita(im)
    im[..., :3] *= im[..., 3:] / 255  # con el color multiplicado por su alfa, para que el fondo no manche el borde
    ancho = cv2.dilate(im[..., 3], cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * borde + 1,) * 2))[..., None]
    im += np.array([*TINTA, 255], np.float32) * (ancho / 255) * (1 - im[..., 3:] / 255)
    x0, y0, x1, y1 = caja
    w, h = (x1 - x0) * kx, (y1 - y0) * ky
    p = cv2.resize(im[y0:y1, x0:x1], (round(w * PX), round(h * PX)), interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, f'img/accesorios/{nombre}.webp')
    cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'{nombre}.webp {os.path.getsize(f) / 1024:.1f} KB')
    cx, cy, a, b = centro
    return [round(v, 2) for v in (a + (x0 - cx) * kx, b + (y0 - cy) * ky, w, h)]


def sin_campana(im):
    cv2.circle(im, (512, 822), 108, (0, 0, 0, 0), -1)


def sin_tubo(im):
    im[:246] = 0  # queda solo el cuello, que se mete detrás del tubo


# El centro del borde de abajo del tubo va en (115, 150), a la altura de los otros estetoscopios
print('ESTETO_TUBO =', guardar('colgado', 'esteto-dorado', (96, 150, 928, 735), 4, 0.159, 0.13, (512, 722, 115, 150), sin_campana))
print('ESTETO_CAMPANA =', guardar('campana', 'esteto-campana', (176, 210, 848, 980), 28, 0.0374, 0.0374, (512, 642, 0, 0), sin_tubo))
