# Recorta la corona de hemoglobina (fondo verde liso) y, de Hemi orgulloso, una gema encendida.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/corona_hemoglobina.py
# Imprime CORONA_HB_IMG = [x, y, ancho, alto] y CORONA_HB_GEMAS = [[x, y, radio]…] para js/mascota.js.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/corona-hemoglobina')
PX = 5  # píxeles por unidad de Hemi
KX, KY = 0.112, 0.092  # algo más baja que en el dibujo, para que quepa en las tarjetas; los aros siguen redondos
CX, CY, X, Y = 512, 800, 118, 51.5  # el centro de su borde de abajo, en el dibujo y en Hemi
AROS = [(204, 336, 94, 54), (404, 240, 100, 60), (620, 240, 100, 60), (820, 336, 94, 54)]  # x, y, radio del aro y de la gema


def guardar(nombre, p):
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, 'img/accesorios', nombre + '.webp')
    cv2.imwrite(f, p.clip(0, 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'{nombre}.webp {os.path.getsize(f) / 1024:.1f} KB')


im = cv2.imread(os.path.join(REF, 'corona.webp'))
b, g, r = [im[..., i].astype(np.float32) for i in range(3)]
sobra = g - np.maximum(r, b)
alfa = np.clip((0.82 - sobra / np.median(sobra[:40])) / 0.7, 0, 1)
im = np.dstack([np.dstack([b, np.minimum(g, np.maximum(r, b)), r]) * alfa[..., None], alfa * 255])

x0, y0, w, h = cv2.boundingRect((alfa > 0.05).astype(np.uint8))
arriba = Y + (240 - CY) * KY - 102 * KX  # lo más alto: los aros de oro, sin achatar
caja = [X + (x0 - CX) * KX, arriba, w * KX, Y + 2 * KY - arriba]
W, H = round(caja[2] * PX), round(caja[3] * PX)


def en_lienzo(kx, ky, cx, cy, x, y, masc=1.0):
    """El dibujo a esa escala, con (cx, cy) puesto en (x, y) de Hemi."""
    s = 4  # a cuatro veces el tamaño y luego se reduce, para que los bordes queden suaves
    m = np.float32([[kx * PX * s, 0, (x - caja[0] - cx * kx) * PX * s], [0, ky * PX * s, (y - caja[1] - cy * ky) * PX * s]])
    p = cv2.warpAffine((im * masc).astype(np.float32), m, (W * s, H * s), flags=cv2.INTER_LINEAR)
    return cv2.resize(p, (W, H), interpolation=cv2.INTER_AREA)


lienzo = en_lienzo(KX, KY, CX, CY, X, Y)
gemas = []
for cx, cy, aro, gema in AROS:
    masc = np.zeros(im.shape[:2], np.float32)
    cv2.circle(masc, (cx, cy), aro, 1, -1, cv2.LINE_AA)
    x, y = X + (cx - CX) * KX, Y + (cy - CY) * KY
    p = en_lienzo(KX, KX, cx, cy, x, y, masc[..., None])
    lienzo = p + lienzo * (1 - p[..., 3:] / 255)
    gemas.append([round(v, 2) for v in (x, y, gema * KX)])
guardar('corona-hb', lienzo)

p = cv2.imread(os.path.join(REF, 'hemi-orgulloso.webp'), cv2.IMREAD_UNCHANGED)[126 - 32 : 126 + 32, 454 - 32 : 454 + 32]
p = cv2.resize(p, (96, 96), interpolation=cv2.INTER_CUBIC).astype(np.float32)
y, x = np.mgrid[:96, :96]
p[..., 3] = np.clip((40.5 - np.hypot(x - 47.5, y - 47.5)) / 2, 0, 1) * 255  # 27 px de los 32
p[..., :3] *= p[..., 3:] / 255
guardar('corona-hb-gema', p[7:89, 7:89])

print('CORONA_HB_IMG =', [round(v, 2) for v in caja])
print('CORONA_HB_GEMAS =', gemas)
