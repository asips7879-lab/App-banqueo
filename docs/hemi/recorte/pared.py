# Recorta la pared de tejido del "?" de la tienda (fases 0–4) y los 6 cuadros del despegue, con fondo (y agujero)
# transparentes, y los guarda en img/grietas/. Herramienta de desarrollo: la app y las pruebas no la usan.
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/pared.py
# Entra: docs/hemi/referencias/pared-1..4.webp (las 4 fases de Jorge) y despegue.webp (su lámina de 6 cuadros).
import os
import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs', 'hemi', 'referencias')
SALE = os.path.join(RAIZ, 'img', 'grietas')
MARGEN = 1.14  # el lienzo llega a 1,14 × el radio del disco, para los vasos que sobresalen en la fase 4
LADO = round(2 * 84 * MARGEN * 2)  # 168 px de vitrina × margen, a 2x: 383
CALIDAD = [cv2.IMWRITE_WEBP_QUALITY, 84]


def leer(nombre):  # RGB, como las maquetas
    return cv2.cvtColor(cv2.imread(os.path.join(REF, nombre)), cv2.COLOR_BGR2RGB)


def guardar(rgb, alfa, cx, cy, s, nombre):
    """Corta el cuadrado de lado 2s alrededor de (cx, cy) (transparente fuera de la imagen) y lo lleva a LADO."""
    x0, y0, x1, y1 = (round(v) for v in (cx - s, cy - s, cx + s, cy + s))
    p = max(0, -x0, -y0, x1 - rgb.shape[1], y1 - rgb.shape[0])
    a = alfa.astype(np.float32)[..., None] / 255
    pre = np.dstack([rgb.astype(np.float32) * a, a * 255])  # premultiplicado: sin halo del fondo al achicar
    pre = cv2.copyMakeBorder(pre, p, p, p, p, cv2.BORDER_CONSTANT, value=0)[y0 + p : y1 + p, x0 + p : x1 + p]
    pre = cv2.resize(pre, (LADO, LADO), interpolation=cv2.INTER_AREA)
    al = pre[..., 3:]
    color = np.where(al > 0, pre[..., :3] * 255 / np.maximum(al, 1e-3), 0)
    rgba = np.dstack([color, al]).clip(0, 255).astype(np.uint8)
    cv2.imwrite(os.path.join(SALE, nombre), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA), CALIDAD)


def mascara(a):
    h, w, _ = a.shape
    bg = np.median(np.array([a[5, 5], a[5, w - 6], a[h - 6, 5], a[h - 6, w - 6], a[h // 2, 5], a[5, w // 2]]), 0)
    dif = a.astype(int) - bg
    # tejido: más claro que el fondo o rojizo; la sombra de abajo es más oscura y no rojiza, así que queda fuera
    m = ((dif.sum(2) > 40) | (a[..., 0].astype(int) - a[..., 2] > 40)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    # rellena agujeros: lo que no se alcanza desde el borde es parte del disco
    ff = m.copy() * 255
    cv2.floodFill(ff, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 128)
    m = (ff != 128).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    m = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    nucleo = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61)))
    cs, _ = cv2.findContours(nucleo, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    (cx, cy), r = cv2.minEnclosingCircle(max(cs, key=cv2.contourArea))
    return m, cx, cy, r


os.makedirs(SALE, exist_ok=True)

# Pared: grieta-1..4 son las fases de Jorge; grieta-0, la fase 1 sin la herida del centro.
fases = [leer(f'pared-{i}.webp') for i in (1, 2, 3, 4)]
datos = [mascara(f) for f in fases]
f0 = fases[0].copy()
herida = np.zeros(f0.shape[:2], np.uint8)
cv2.ellipse(herida, (515, 397), (138, 70), -42, 0, 360, 255, -1)  # elipse inclinada a mano sobre la herida
f0 = cv2.inpaint(f0, herida, 12, cv2.INPAINT_TELEA)
peso = cv2.GaussianBlur(herida.astype(np.float32) / 255, (0, 0), 10)[..., None] * 0.8  # suaviza el relleno
f0 = (f0 * (1 - peso) + cv2.GaussianBlur(f0, (0, 0), 5) * peso).astype(np.uint8)
for i, (f, (m, cx, cy, r)) in enumerate(zip([f0] + fases, [datos[0]] + datos)):
    alfa = cv2.GaussianBlur(m.astype(np.float32) * 255, (0, 0), 1.2).clip(0, 255)
    guardar(f, alfa, cx, cy, r * MARGEN, f'grieta-{i}.webp')
    print(f'grieta-{i}: centro ({cx:.0f}, {cy:.0f}) radio {r:.0f}')

# Despegue: 6 cuadros de la lámina (rejilla 3 × 2); tejido rojizo o claro, fondo y agujero gris azulado oscuro.
a = leer('despegue.webp')
r, g, b = (a[..., i].astype(int) for i in range(3))
tej = ((r - b > 35) | (r + g + b > 240)).astype(np.uint8)
tej = cv2.morphologyEx(tej, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
CENTROS = [(234, 198), (672, 198), (1110, 198), (234, 564), (672, 565), (1110, 565)]
RADIO = 160
yy, xx = np.mgrid[0 : a.shape[0], 0 : a.shape[1]]
for k, (cx, cy) in enumerate(CENTROS, 1):
    cerca = np.hypot(xx - cx, yy - cy) < RADIO * 1.3  # deja fuera el número del cuadro
    alfa = cv2.GaussianBlur((tej * cerca).astype(np.float32) * 255, (0, 0), 0.8).clip(0, 255)
    guardar(a, alfa, cx, cy, RADIO * MARGEN, f'despegue-{k}.webp')
    print(f'despegue-{k}: centro ({cx}, {cy})')
