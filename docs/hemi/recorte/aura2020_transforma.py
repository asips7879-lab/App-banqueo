# Saca de la secuencia de Jorge el pelo dorado y las dos caras (seria y gritando, con sus venas) de la transformación con el
# Aura de 20/20. La piel pasa a sombras y luces transparentes: así toma el color de la salud de Hemi.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/aura2020_transforma.py
# Imprime PODER_IMG = { pieza: [x, y, ancho, alto] } para js/mascota.js.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
lee = lambda n: cv2.imread(os.path.join(RAIZ, f'docs/hemi/referencias/aura-2020/transforma-{n}.webp'))[..., :3].astype(np.float32)
SERIA, GRITO = lee(1), lee(3)
ALTO, ANCHO = SERIA.shape[:2]
# el cuerpo de las imágenes (x 195 a 550, y 365 a 695) sobre el de la app (x 48 a 188, y 40 a 172)
KX, KY = 140 / 355, 132 / 330
A = lambda x, y, ky=KY, y0=365, b=40: (118 + (x - 372.5) * KX, b + (y - y0) * ky)
elipse = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)


def guardar(nombre, bgr, alfa, ky=KY):
    ys, xs = np.nonzero(alfa > 0.02)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    f = os.path.join(RAIZ, f'img/accesorios/poder-{nombre}.webp')
    im = np.dstack([bgr, alfa * 255])[y0:y1, x0:x1].clip(0, 255).astype(np.uint8)
    cv2.imwrite(f, im, [cv2.IMWRITE_WEBP_QUALITY, 88])
    x, y = A(x0, y0, ky)
    print(f'  {nombre}: {[round(float(v), 2) for v in (x, y, (x1 - x0) * KX, (y1 - y0) * ky)]}, // {os.path.getsize(f) / 1024:.1f} KB')


b, g, r = cv2.split(SERIA)
# ---- pelo: lo amarillo de arriba con su contorno ----
fondo = np.zeros((ALTO + 2, ANCHO + 2), np.uint8)
cv2.floodFill(SERIA.astype(np.uint8), fondo, (2, 2), 0, (14,) * 3, (14,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE)
# los brillos casi blancos del pelo cuentan: el contorno los separa del fondo
amarillo = ((fondo[1:-1, 1:-1] == 0) & (r - g < 95) & (r > 110) & (r >= b)).astype(np.uint8)
amarillo[452:] = 0
amarillo[442:, 255:] = 0  # las cejas
amarillo = cv2.morphologyEx(amarillo, cv2.MORPH_CLOSE, elipse(4))
n, zonas, datos, _ = cv2.connectedComponentsWithStats(amarillo)
pelo = (zonas == 1 + datos[1:, 4].argmax()).astype(np.uint8)
lejos = cv2.distanceTransform(1 - pelo, cv2.DIST_L2, 5)
tinta = np.clip(1.08 - r / 215, 0, 1)  # contorno: sobre blanco y sobre rojo, lo que le falta al rojo
alfa = np.where(pelo > 0, 1, tinta * np.clip(5.5 - lejos, 0, 1))
bgr = np.where((pelo > 0)[..., None], SERIA, np.float32([18, 16, 26]))
KY_PELO = 0.31  # un poco más bajo que en la imagen: si no, se sale de las tarjetas
print('PODER_IMG = {')
guardar('pelo', bgr, alfa, KY_PELO)

# ---- caras ----
HONDO = np.float32([30, 35, 212])  # el hoyo de Hemi, donde va la cara (PIEL.normal.hondo)
NEGRO = np.float32([10, 6, 38])
yy, xx = np.mgrid[:ALTO, :ANCHO].astype(np.float32)
hoyo = np.clip((1 - np.hypot((xx - 366) / 109, (yy - 495) / 133)) * 40, 0, 1)


def cara(nombre, im, zona, boca):
    b, g, r = cv2.split(im)
    solido = ((g - b > 40) | (im.max(2) - im.min(2) < 45) & (r > 95) | (g > r + 8)).astype(np.uint8)
    cv2.fillPoly(solido, [np.int32(boca)], 1)
    solido = cv2.GaussianBlur(cv2.morphologyEx(solido, cv2.MORPH_CLOSE, elipse(1)).astype(np.float32), (3, 3), 0)
    # piel = hoyo oscurecido con NEGRO (según el rojo) y luego aclarado con blanco (según el verde)
    d = np.clip((HONDO[2] - r) / (HONDO[2] - NEGRO[2]), 0, 1)
    verde = HONDO[1] + (NEGRO[1] - HONDO[1]) * d
    w = np.clip((g - verde) / (255 - verde), 0, 1)
    alfa = 1 - (1 - d) * (1 - w)
    bgr = (w[..., None] * 255 + ((1 - w) * d)[..., None] * NEGRO) / np.maximum(alfa, 1e-3)[..., None]
    bgr = bgr + (im - bgr) * solido[..., None]
    alfa = (alfa + (1 - alfa) * solido) * zona * np.clip(lejos - 5, 0, 1)  # sin pelo: puede llevar gorro
    guardar(nombre, bgr, alfa)


cara('seria', SERIA, hoyo, [[0, 0]] * 3)
BOCA = [(315, 541), (383, 541), (388, 552), (384, 600), (372, 619), (332, 619), (320, 606), (314, 560)]
# el mentón baja más que el hoyo; las venas del cuerpo son lo que cambió entre las dos imágenes
menton = np.zeros((ALTO, ANCHO), np.uint8)
cv2.fillPoly(menton, [np.int32([(262, 540), (284, 600), (322, 636), (352, 645), (392, 632), (440, 590), (465, 540)])], 1)
cambia = (np.abs(cv2.GaussianBlur(GRITO, (3, 3), 0) - cv2.GaussianBlur(SERIA, (3, 3), 0)).max(2) > 34).astype(np.uint8)
dentro = np.zeros((ALTO, ANCHO), np.uint8)
for x0, y0, x1, y1 in ((197, 505, 243, 566), (230, 587, 258, 634), (483, 420, 535, 496), (466, 616, 497, 658)):
    dentro[y0:y1, x0:x1] = 1
venas = cv2.morphologyEx(cambia * dentro, cv2.MORPH_OPEN, elipse(1))
n, zonas, datos, _ = cv2.connectedComponentsWithStats(venas)
venas = np.isin(zonas, [i for i in range(1, n) if datos[i, 4] > 60]).astype(np.uint8)
venas = cv2.GaussianBlur(cv2.dilate(venas, elipse(1)).astype(np.float32), (3, 3), 0)
zona = np.maximum(np.maximum(hoyo, cv2.GaussianBlur(menton.astype(np.float32), (5, 5), 0)), venas)
cara('grito', GRITO, zona, BOCA)
print('}')
