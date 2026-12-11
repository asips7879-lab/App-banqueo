# Recorta el pelo de una referencia (docs/hemi/referencias/<peinado>.webp), lo ajusta a la cabeza de Hemi y lo
# guarda en img/peinados/. Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/recortar.py copete
# Imprime la fila para PEINADOS_IMG de js/mascota.js: <archivo>: [x, y, ancho, alto],
import sys, json, os
import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..', '..'))
LINEA = (26, 26, 42, 255)  # #2A1A1A en BGRA
HEMI = (118, 106, 70, 66)  # elipse del cuerpo de Hemi: cx, cy, rx, ry

# Por peinado:
#   elipse: cuerpo de Hemi en la referencia (cx, cy, rx, ry en píxeles), para pasar a unidades de Hemi
#   arriba: el pelo empieza por encima de esta fila de la referencia (deja fuera piernas y brazos)
#   ancla:  y de Hemi que casi no se mueve al ajustar (lo más alto del pelo)
CONFIG = {
    'copete': dict(elipse=(718.4, 312.3, 205.9, 220.3), arriba=330, ancla=21.0),
}
TOPE = 52.5  # sobre las cejas (x 78-160) el borde de abajo del pelo no baja de aquí


def cortar(nombre, cfg):
    """Pelo de la referencia con fondo transparente (BGRA) y su caja en unidades de Hemi."""
    im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias', nombre + '.webp'))
    b, g, r = [im[..., i].astype(int) for i in range(3)]
    lum = (r + g + b) / 3
    pelo = ((r - b < 42) & (r - g < 30) & (r - b > -6) & (lum > 30) & (lum < 175) & (g < 170)).astype(np.uint8) * 255
    rojo = (r > 150) & (g < 110) & (b < 110)  # el cuerpo no es pelo
    pelo[rojo] = 0
    pelo = cv2.morphologyEx(pelo, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(pelo)
    quedan = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 1500 and st[i, cv2.CC_STAT_TOP] < cfg['arriba']]
    masc = np.isin(lab, quedan).astype(np.uint8) * 255
    masc = cv2.morphologyEx(masc, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    # la línea negra del dibujo: oscuros pegados al pelo
    borde = cv2.bitwise_and(cv2.dilate(masc, np.ones((11, 11), np.uint8)), (lum < 80).astype(np.uint8) * 255)
    alfa = cv2.morphologyEx(cv2.bitwise_or(masc, borde), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    alfa[((r > 120) & (r - g > 60)) | (lum > 200)] = 0  # fuera el rojo del cuerpo y el blanco del fondo
    alfa = cv2.GaussianBlur(alfa, (3, 3), 0)
    ys, xs = np.nonzero(alfa > 20)
    x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
    cx, cy, ax, ay = cfg['elipse']
    hx = lambda x: HEMI[0] + (x - cx) / ax * HEMI[2]
    hy = lambda y: HEMI[1] + (y - cy) / ay * HEMI[3]
    caja = dict(x=hx(x0), y=hy(y0), w=hx(x1) - hx(x0), h=hy(y1) - hy(y0))
    return np.dstack([im, alfa])[y0:y1, x0:x1].astype(np.float32), caja


def ajustar(im, c, m, ancla):
    """Estira o encoge cada columna (con la parte de arriba casi quieta) para que el pelo toque el contorno + 1 en
    toda la cabeza (x 56-172), no baje de TOPE sobre las cejas (x 78-160) y nunca llegue a 1.5 de una ceja."""
    H, W = im.shape[:2]
    uy, ux = c['h'] / H, c['w'] / W
    xh = c['x'] + (np.arange(W) + 0.5) * ux
    bx = np.array(sorted(int(k) for k in m['borde']))
    borde = np.interp(xh, bx, [m['borde'][str(k)] for k in bx])
    cy = {int(k): v for k, v in m['cejas'].items()}
    ceja = np.array([min(cy.get(k, 999) for k in range(int(np.floor(x)) - 1, int(np.ceil(x)) + 2)) for x in xh])
    a = im[..., 3]
    tiene = (a > 128).any(0)
    fondo = np.array([c['y'] + (np.nonzero(a[:, j] > 128)[0].max() + 1) * uy if tiene[j] else ancla + 1 for j in range(W)])
    cabeza = (xh >= 56) & (xh <= 172) & tiene
    lo = np.where(cabeza, borde + 1, -1e9)
    hi = np.where((xh >= 78) & (xh <= 160), TOPE, 1e9)
    kL = np.maximum(1, (lo - ancla) / (fondo - ancla))  # estirar hacia abajo donde falta
    kU = np.minimum(1, (hi - ancla) / (fondo - ancla))  # encoger donde taparía la cara
    v = max(1, int(6 / ux))
    ventana = lambda k, f: np.array([f(k[max(0, j - v): j + v + 1]) for j in range(W)])
    media = lambda k: np.convolve(np.pad(k, v, mode='edge'), np.ones(2 * v + 1) / (2 * v + 1), mode='valid')
    # suaves sin pasar el límite: máximo (o mínimo) en la ventana y después promedio
    k = media(ventana(kU, np.min)) + media(ventana(kL, np.max)) - 1
    k = np.minimum(k, np.maximum(0.3, (ceja - 1.5 - ancla) / (fondo - ancla)))  # cejas: límite duro
    extra = int(np.ceil(max(0, ancla + (fondo.max() - ancla) * k.max() - (c['y'] + c['h'])) / uy)) + 2
    yo = c['y'] + (np.arange(H + extra)[:, None] + 0.5) * uy
    mapy = (((ancla + (yo - ancla) / k[None, :]) - c['y']) / uy - 0.5).astype(np.float32)
    mapx = np.broadcast_to(np.arange(W)[None, :], mapy.shape).astype(np.float32)
    res = cv2.remap(im, mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    c = dict(c, h=c['h'] + extra * uy)
    # sello: justo encima de la línea de la cabeza, si hay pelo a menos de 4 unidades arriba, se pinta con la línea
    # oscura (tapa los piquitos transparentes entre mechones donde el pelo se apoya en la cabeza)
    for j in np.nonzero(cabeza)[0]:
        y0, y1 = int((borde[j] - 3 - c['y']) / uy), int((borde[j] + 0.5 - c['y']) / uy)
        for i in range(max(0, y0), min(res.shape[0], y1)):
            if res[i, j, 3] < 200 and (res[max(0, i - int(4 / uy)): i, j, 3] > 128).any():
                res[i, j] = LINEA
    return res, c


def limpiar(im, c, m):
    """Alfa a 0 en las burbujas (+2) y lo rojizo que deja el recorte (el cuerpo de la referencia), al color de la
    línea: el pelo es café (rojo - verde < 25), nunca rojo."""
    H, W = im.shape[:2]
    X = c['x'] + (np.arange(W)[None, :] + 0.5) * c['w'] / W
    Y = c['y'] + (np.arange(H)[:, None] + 0.5) * c['h'] / H
    for bx, by, r in m['burbujas']:
        im[(X - bx) ** 2 + (Y - by) ** 2 < (r + 2) ** 2, 3] = 0
    rojizo = (im[..., 3] > 0) & (im[..., 2] - im[..., 1] > 40)
    im[rojizo, :3] = LINEA[:3]
    return im


def main(nombre):
    cfg = CONFIG[nombre]
    m = json.load(open(os.path.join(AQUI, 'medidas.json')))
    im, c = cortar(nombre, cfg)
    im, c = ajustar(im, c, m, cfg['ancla'])
    im = limpiar(im, c, m)
    out = os.path.join(RAIZ, 'img/peinados', nombre + '.webp')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    cv2.imwrite(out, np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f"{nombre}: [{c['x']:.2f}, {c['y']:.2f}, {c['w']:.2f}, {c['h']:.2f}],  // {os.path.getsize(out) // 1024} KB")


if __name__ == '__main__':
    main(sys.argv[1])
