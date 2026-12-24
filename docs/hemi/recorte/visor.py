# Arma el visor del escudo anti-preguntas trampa y recorta la X y el choque.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/visor.py
# Imprime las cajas [x, y, ancho, alto] de VISOR_IMG para js/mascota.js, en unidades de Hemi: el visor, en su sitio; la X y
# el choque, desde su centro.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
PX = 5  # píxeles por unidad de Hemi
KX, CX = 0.138, 118  # ancho del visor y centro de la cara


def leer(n):
    f = os.path.join(RAIZ, 'docs/hemi/referencias/visor', n + '.webp')
    return cv2.imread(f, cv2.IMREAD_UNCHANGED).astype(np.float32)


def guardar(n, p, caja):
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    p[..., 3] = np.round(p[..., 3] / 5) * 5  # menos tonos de transparencia: el archivo pesa la mitad
    f = os.path.join(RAIZ, 'img/accesorios', n + '.webp')
    cv2.imwrite(f, p.clip(0, 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
    print(n, [round(float(v), 2) for v in caja], p.shape[1::-1], os.path.getsize(f) // 1024, 'KB')


v = leer('visor')
# La lámina, más clara: apagaba el rojo de Hemi, que indica su salud
dentro = np.zeros((1026, 1026), np.uint8)
cv2.floodFill((v[..., 3] > 200).astype(np.uint8), dentro, (512, 600), 1, flags=4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
dentro = dentro[1:-1, 1:-1] > 0
v[dentro, 3] = np.interp(v[dentro, 3], [0, 38, 140, 200], [0, 15, 105, 190])
v[..., :3] *= v[..., 3:] / 255
# La banda, más baja que en el dibujo, para no tapar las cejas; la lámina se estira hasta debajo de la boca
X0, X1, ARRIBA, ABAJO = 110, 914, 43, 150
lienzo = np.zeros(((ABAJO - ARRIBA) * PX, round((X1 - X0) * KX * PX), 4), np.float32)
for y0, y1, a, b in ((300, 893, 58.5, 150), (160, 318, 43, 60)):
    f0, f1 = round((a - ARRIBA) * PX), round((b - ARRIBA) * PX)
    p = cv2.resize(v[y0:y1, X0:X1], (lienzo.shape[1], f1 - f0), interpolation=cv2.INTER_AREA)
    lienzo[f0:f1] = p + lienzo[f0:f1] * (1 - p[..., 3:] / 255)
guardar('visor', lienzo, (CX - (512 - X0) * KX, ARRIBA, (X1 - X0) * KX, ABAJO - ARRIBA))

for n, k in (('visor-equis', 82 / 1024), ('visor-choque', 62 / 1024)):
    im = leer(n[6:])
    im[..., :3] *= im[..., 3:] / 255
    x, y, w, h = cv2.boundingRect((im[..., 3] > 8).astype(np.uint8))
    p = cv2.resize(im[y:y + h, x:x + w], None, fx=k * PX, fy=k * PX, interpolation=cv2.INTER_AREA)
    guardar(n, p, ((x - 512) * k, (y - 512) * k, w * k, h * k))
