# Saca de la secuencia de Jorge el pelo dorado y las tres caras (seria, gritando y gritando con los ojos en blanco) de la
# transformación con el Aura de 20/20. De la piel solo quedan los pliegues y la vena, como sombras y luces transparentes: así
# la cara tiene el color de la salud de Hemi.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/aura2020_transforma.py
# Imprime PODER_IMG = { pieza: [x, y, ancho, alto] } para js/mascota.js.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
lee = lambda n: cv2.imread(os.path.join(RAIZ, f'docs/hemi/referencias/aura-2020/transforma-{n}.webp'))[..., :3].astype(np.float32)
CARAS = {'seria': lee(1), 'grito': lee(2), 'furia': lee(3)}
ALTO, ANCHO = CARAS['seria'].shape[:2]
# el cuerpo de las imágenes (x 217 a 618, y 405 a 780) sobre el de la app (x 48 a 188, y 40 a 172)
KX, KY = 140 / 401, 132 / 375
KY_PELO = 0.28  # el pelo, un poco más bajo que en la imagen: si no, se sale de las tarjetas
elipse = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)


def guardar(nombre, bgr, alfa, ky=KY):
    ys, xs = np.nonzero(alfa > 0.02)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    f = os.path.join(RAIZ, f'img/accesorios/poder-{nombre}.webp')
    im = np.dstack([bgr, alfa * 255])[y0:y1, x0:x1].clip(0, 255).astype(np.uint8)
    cv2.imwrite(f, im, [cv2.IMWRITE_WEBP_QUALITY, 88])
    caja = (118 + (x0 - 417.5) * KX, 40 + (y0 - 405) * ky, (x1 - x0) * KX, (y1 - y0) * ky)
    print(f'  {nombre}: {[round(float(v), 2) for v in caja]}, // {os.path.getsize(f) / 1024:.1f} KB')


# ---- pelo: lo amarillo de arriba con su contorno ----
b, g, r = cv2.split(CARAS['seria'])
fondo = np.zeros((ALTO + 2, ANCHO + 2), np.uint8)
cv2.floodFill(CARAS['seria'].astype(np.uint8), fondo, (2, 2), 0, (14,) * 3, (14,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE)
# los brillos casi blancos del pelo cuentan: el contorno los separa del fondo
fondo = fondo[1:-1, 1:-1]
orilla = (cv2.dilate(fondo, elipse(4)) > 0) & (b > 205)
amarillo = ((fondo == 0) & ~orilla & (r - g < 95) & (r > 110) & (r >= b)).astype(np.uint8)
amarillo[520:] = 0
for x0, x1, y0 in ((282, 312, 496), (312, 340, 512), (340, ANCHO, 498)):
    amarillo[y0:, x0:x1] = 0  # las cejas
amarillo = cv2.morphologyEx(amarillo, cv2.MORPH_CLOSE, elipse(4))
amarillo[(fondo > 0) | orilla] = 0
n, zonas, datos, _ = cv2.connectedComponentsWithStats(amarillo)
pelo = (zonas == 1 + datos[1:, 4].argmax()).astype(np.uint8)
lejos = cv2.distanceTransform(1 - pelo, cv2.DIST_L2, 5)
tinta = np.clip((205 - r) / 160, 0, 1)  # contorno: sobre blanco y sobre rojo, lo que le falta al rojo
alfa = np.where(pelo > 0, 1, tinta * np.clip(6 - lejos, 0, 1))
print('PODER_IMG = {')
guardar('pelo', np.where((pelo > 0)[..., None], CARAS['seria'], np.float32([18, 16, 26])), alfa, KY_PELO)

# ---- caras ----
NEGRO = np.float32([10, 6, 38])
for nombre, im in CARAS.items():
    # vena, entrecejo, ojos y cejas, boca y mentón: el resto (el hoyo y sus brillos) ya lo dibuja la app
    zona = np.zeros((ALTO, ANCHO), np.float32)
    boca = ((365, 600, 425, 650),) if nombre == 'seria' else ((346, 596, 443, 702), (368, 700, 420, 718))
    for x0, y0, x1, y1 in (*(() if nombre == 'seria' else ((406, 430, 455, 490),)), (335, 482, 450, 500), (274, 494, 518, 606), *boca):
        zona[y0:y1, x0:x1] = 1
    zona = cv2.GaussianBlur(zona, (5, 5), 0) * np.clip(lejos - 6, 0, 1)
    b, g, r = cv2.split(im)
    # cejas, ojos y boca, enteros: lo que no es rojo, relleno y con su contorno
    claro = ((g > 105) & (zona > 0.5)).astype(np.uint8)
    n, zonas, datos, _ = cv2.connectedComponentsWithStats(claro)
    claro = np.isin(zonas, [i for i in range(1, n) if datos[i, 4] > 250 and (g - b)[zonas == i].mean() + g[zonas == i].mean() > 165]).astype(np.uint8)
    if nombre != 'seria':  # la boca, desde los dientes de arriba hasta los de abajo
        dientes = claro.copy()
        dientes[:596] = 0
        borde = cv2.convexHull(np.argwhere(dientes)[:, ::-1].astype(np.int32))
        cv2.fillConvexPoly(claro, borde, 1)
    bordes, _ = cv2.findContours(claro, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    cv2.drawContours(claro, bordes, -1, 1, -1)
    claro[(r > 195) & (g < 62)] = 0  # piel sobre el labio
    solido = np.clip(1.5 - cv2.distanceTransform(1 - claro, cv2.DIST_L2, 5), 0, 1)
    # pliegues y contornos: cuánto se oscurece o aclara la piel; los tonos del hoyo quedan fuera
    d = np.clip((168 - r) / (168 - NEGRO[2]), 0, 1)
    w = np.clip((g - 75) / 180, 0, 1) * (r > 200)
    alfa = np.maximum(d, w)
    bgr = np.where((w > d)[..., None], 255, NEGRO)
    bgr = bgr + (im - bgr) * solido[..., None]
    alfa = np.maximum(alfa, solido) * zona
    n, zonas, datos, _ = cv2.connectedComponentsWithStats((alfa > 0.02).astype(np.uint8))
    alfa[np.isin(zonas, [i for i in range(1, n) if datos[i, 4] < 45])] = 0  # motas
    guardar(nombre, bgr, alfa)
print('}')
