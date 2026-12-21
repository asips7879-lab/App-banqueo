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
#   ancla:  y de Hemi que casi no se mueve al ajustar (lo más alto del pelo; en la melena, lo de delante)
#   partes: el pelo va en dos imágenes, <peinado> delante (lo que pisa la cabeza) y <peinado>-atras
#   subir:  unidades que sube todo el pelo antes de ajustarlo (el afro: así se encoge menos y sigue redondo)
CONFIG = {
    'copete': dict(elipse=(718.4, 312.3, 205.9, 220.3), arriba=330, ancla=21.0),
    'melena': dict(elipse=(718.4, 312.3, 205.9, 220.3), arriba=736, ancla=40.0, partes=True),
    # rulos y afro: el mismo cuerpo que el copete (bordes iguales fila por fila)
    'rulos': dict(elipse=(718.4, 312.3, 205.9, 220.3), arriba=330, ancla=21.0),
    'afro': dict(elipse=(718.4, 312.3, 205.9, 220.3), arriba=330, ancla=8.0, subir=10.0),
}
TOPE = 52.5  # sobre las cejas (x 78-160) el borde de abajo del pelo no baja de aquí


def hoyos(vacio, area=400):
    """Partes chicas de `vacio` encerradas (que no tocan el borde de la imagen)."""
    H, W = vacio.shape
    n, lab, st, _ = cv2.connectedComponentsWithStats(vacio.astype(np.uint8))
    dentro = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] < area and st[i, 0] > 0 and st[i, 1] > 0
              and st[i, 0] + st[i, 2] < W and st[i, 1] + st[i, 3] < H]
    return np.isin(lab, dentro)


def cortar(nombre, cfg):
    """Pelo de la referencia con fondo transparente (BGRA) y su caja en unidades de Hemi."""
    im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias', nombre + '.webp'))
    b, g, r = [im[..., i].astype(int) for i in range(3)]
    lum = (r + g + b) / 3
    # café: verde >= azul (los zapatos granates tienen más azul que verde)
    pelo = (r - b < 42) & (r - g < 30) & (r - b > -6) & (g - b > -3) & (lum > 30) & (lum < 175) & (g < 170)
    pelo = pelo.astype(np.uint8) * 255
    rojo = (r > 150) & (g < 110) & (b < 110)  # el cuerpo no es pelo
    pelo[rojo] = 0
    pelo = cv2.morphologyEx(pelo, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(pelo)
    quedan = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 1500 and st[i, cv2.CC_STAT_TOP] < cfg['arriba']]
    masc = np.isin(lab, quedan).astype(np.uint8) * 255
    masc = cv2.morphologyEx(masc, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    # agujeritos encerrados por el pelo (café algo más rojizo que el umbral): son pelo; el blanco y el rojo
    # del cuerpo se quitan igual más abajo
    masc[hoyos(masc == 0)] = 255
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


def rellenar(im, c):
    """Huecos del pelo de atrás donde en la referencia algo lo tapaba (brazo, piernas, mochila, burbujas): se
    cierra el alfa solo sobre lo que no es fondo blanco ni el cuerpo, y el color se inventa desde el pelo vecino."""
    H, W = im.shape[:2]
    X = c['x'] + (np.arange(W)[None, :] + 0.5) * c['w'] / W
    Y = c['y'] + (np.arange(H)[:, None] + 0.5) * c['h'] / H
    fuera = ((X - HEMI[0]) / (HEMI[2] + 1)) ** 2 + ((Y - HEMI[1]) / (HEMI[3] + 1)) ** 2 > 1
    b, g, r = [im[..., i] for i in range(3)]
    lum = im[..., :3].mean(2)
    # fuera las líneas negras del brazo y las piernas de la referencia que cruzan el pelo (oscuro pegado a lo rojo)
    rojo = ((r > 150) & (g < 110) & (b < 110)).astype(np.uint8)
    im[fuera & (lum < 80) & (cv2.dilate(rojo, np.ones((9, 9), np.uint8)) > 0), 3] = 0
    a = (im[..., 3] > 128).astype(np.uint8)
    cerrado = cv2.morphologyEx(a, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45)))
    # (el blanco encerrado por el pelo es fondo: el de dentro del mechón suelto en arco de arriba)
    hueco = ((cerrado > 0) & (a == 0) & fuera & (lum < 200)).astype(np.uint8)
    tapado = hueco > 0
    # el color sale solo del pelo de tono medio: el fondo, la línea negra del brazo y las piernas tapados y el
    # borde gris (pelo mezclado con el blanco de la referencia) no cuentan; si no, el relleno sale blanco o negro
    junto = cv2.dilate(hueco, np.ones((15, 15), np.uint8)) > 0
    cerca = (a == 0) | (((lum < 70) | (lum > 95)) & junto)
    bgr = np.clip(im[..., :3], 0, 255).astype(np.uint8)
    original = im.copy()
    im[..., :3] = cv2.inpaint(bgr, (hueco | cerca).astype(np.uint8), 7, cv2.INPAINT_TELEA)
    im[hueco > 0, 3] = 255
    # lo tapado por el brazo y las piernas copia los mechones de la franja de pelo de al lado (izquierda o
    # derecha, donde haya más) en vez de un café liso; lo de las piernas, que llega abajo del todo, copia también
    # el alfa, para terminar en puntas y no en bloque
    fuente = (original[..., 3] > 0) & (hueco == 0)
    clonado = np.zeros_like(fuente)
    n, lab, st, _ = cv2.connectedComponentsWithStats(tapado.astype(np.uint8))
    for i in range(1, n):
        x, y, w, h = st[i, :4]
        m = lab[y:y + h, x:x + w] == i
        lados = [d for d in range(-3 * w, 3 * w + 1) if abs(d) >= w and 0 <= x + d and x + d + w <= W]
        if not lados:
            continue
        d = max(lados, key=lambda d: (fuente[y:y + h, x + d:x + d + w] & m).sum())
        src, hay = original[y:y + h, x + d:x + d + w], fuente[y:y + h, x + d:x + d + w]
        bloque = im[y:y + h, x:x + w]
        if y + h >= H - 3:
            bloque[m] = np.where(hay[m][:, None], src[m], 0)
        else:
            ok = m & hay
            bloque[ok, :3] = src[ok, :3]
        clonado[y:y + h, x:x + w] |= m
    # el borde de lo que se inventó (lo que no tuvo de dónde copiar) lleva la línea del dibujo
    fuera_pelo = cv2.dilate((im[..., 3] == 0).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    im[(hueco > 0) & ~clonado & fuera_pelo, :3] = LINEA[:3]
    return im


def dividir(im, c, m):
    """Delante: lo que pisa la cabeza (desde 2 encima del contorno, que así queda tapado; x 70-176, y < 85).
    Atrás: lo demás, y también debajo de lo de delante hasta 1 dentro del contorno. Si se cortaran en la misma
    línea, como delante se estira y atrás no, entre las dos quedaría una raya por donde se ve el fondo; más abajo
    lo tapa el cuerpo."""
    H, W = im.shape[:2]
    X = c['x'] + (np.arange(W)[None, :] + 0.5) * c['w'] / W
    Y = c['y'] + (np.arange(H)[:, None] + 0.5) * c['h'] / H
    bx = np.array(sorted(int(k) for k in m['borde']))
    borde = np.interp(X, bx, [m['borde'][str(k)] for k in bx])
    delante = (Y >= borde - 2) & (Y < 85) & (X >= 70) & (X <= 176)
    frente, atras = im.copy(), im.copy()
    frente[~delante, 3] = 0
    atras[delante & (Y >= borde + 1), 3] = 0
    return frente, atras


def ajustar_caja(im, c):
    """Recorta la imagen a lo que tiene alfa y corrige su caja."""
    H, W = im.shape[:2]
    ys, xs = np.nonzero(im[..., 3] > 0)
    y0, y1, x0, x1 = max(0, ys.min() - 2), min(H, ys.max() + 3), max(0, xs.min() - 2), min(W, xs.max() + 3)
    uy, ux = c['h'] / H, c['w'] / W
    return im[y0:y1, x0:x1], dict(x=c['x'] + x0 * ux, y=c['y'] + y0 * uy, w=(x1 - x0) * ux, h=(y1 - y0) * uy)


def limpiar(im, halo=True):
    """Al color de la línea: lo rojizo que deja el recorte (el cuerpo de la referencia; el pelo es café, rojo -
    verde < 25, nunca rojo) y, con `halo`, el borde semitransparente y el borde más claro que el pelo (los dos,
    línea mezclada con el blanco de la referencia: en modo oscuro serían un halo claro). Sin `halo` en lo de
    delante de la melena: su borde es el corte, sobre el pelo de atrás, y pintado sería una raya. Las burbujas no
    se borran: van encima del pelo (js/mascota.js)."""
    a = im[..., 3]
    malo = (a > 0) & (im[..., 2] - im[..., 1] > 40)
    if halo:
        borde = (a > 0) & (cv2.dilate((a < 128).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)
        malo |= (a > 0) & ((a < 250) | (borde & (im[..., :3].mean(2) > 110)))
    im[malo, :3] = LINEA[:3]
    return im


def guardar(archivo, im, c):
    out = os.path.join(RAIZ, 'img/peinados', archivo + '.webp')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    cv2.imwrite(out, np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    clave = f"'{archivo}'" if '-' in archivo else archivo
    print(f"{clave}: [{c['x']:.2f}, {c['y']:.2f}, {c['w']:.2f}, {c['h']:.2f}],  // {os.path.getsize(out) // 1024} KB")


def main(nombre):
    cfg = CONFIG[nombre]
    m = json.load(open(os.path.join(AQUI, 'medidas.json')))
    im, c = cortar(nombre, cfg)
    c['y'] -= cfg.get('subir', 0)
    if cfg.get('partes'):
        frente, atras = dividir(im, c, m)
        atras = limpiar(rellenar(atras, c))
        guardar(nombre + '-atras', *ajustar_caja(atras, c))
        im, c = ajustar_caja(frente, c)
    im, c = ajustar(im, c, m, cfg['ancla'])
    guardar(nombre, limpiar(im, halo=not cfg.get('partes')), c)


if __name__ == '__main__':
    main(sys.argv[1])
