# Recorta la bufanda de madrugada y la acomoda al cuerpo de Hemi: banda con el nudo, puntas y los brillos de las dos.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/bufanda.py
# Imprime BUFANDA_IMG y PUNTAS_IMG = [x, y, ancho, alto] (unidades de Hemi) para js/mascota.js.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/bufanda-madrugada')
PX, FINO = 5, 3  # píxeles por unidad de Hemi; se trabaja al triple y se achica al final
CUERPO = (118, 106, 72.5, 68.5)  # el cuerpo de Hemi con su borde: ahí termina la banda
BUFANDA, PUNTAS = (42, 100, 152, 78), (52, 157, 50, 60)  # cajas de salida en Hemi: x, y, ancho, alto
# Escala en x, en y, y qué punto del dibujo cae en qué punto de Hemi. La banda va más plana (deja libre la boca) y las
# puntas más cortas que en el dibujo (si no, arrastran). NUDO es también el eje en el que ondean (css).
NUDO = (85, 156)
BANDA = (0.225, 0.148, (512, 200), (118, 126))
LAZO = (0.13, 0.13, (365, 400), NUDO)
COLA = (0.13, 0.112, (365, 400), NUDO)
# Contornos en el dibujo. HUECO: lo de atrás del cuello, que tapa el cuerpo
HUECO = [(258, 238), (258, 190), (775, 190), (775, 232), (760, 258), (715, 298), (660, 328), (600, 348), (530, 352),
         (466, 342), (452, 318), (430, 303), (395, 303), (350, 292), (322, 294), (290, 275), (268, 252)]
CONTORNO_LAZO = [(312, 302), (345, 290), (440, 304), (466, 334), (462, 348), (430, 350), (412, 372), (402, 420),
                 (410, 505), (385, 512), (330, 492), (290, 478), (268, 452), (272, 420), (282, 380), (296, 330)]
CONTORNO_COLA = [(130, 470), (276, 462), (400, 440), (440, 505), (470, 600), (500, 790), (500, 910), (130, 910)]
LISO = (272, 505)  # la banda debajo del nudo se rehace entre estas dos columnas
# Brillos: cuadro y elipses (x, y, radio x, radio y)
LUNA = [('secuencia-2', (337, 388, 105, 105))]
ESTRELLA = [('secuencia-2', (252, 303, 26, 26))]
ESTRELLAS_COLA = [('secuencia-2', (358, 576, 26, 26)), ('secuencia-3', (357, 701, 26, 26))]


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def poligono(puntos):
    m = np.zeros((1024, 1024), np.uint8)
    cv2.fillPoly(m, [np.array(puntos)], 255)
    return m


def mayor(alfa):
    _, grupo, datos, _ = cv2.connectedComponentsWithStats((alfa > 0).astype(np.uint8))
    return np.where(grupo == 1 + np.argmax(datos[1:, cv2.CC_STAT_AREA]), alfa, 0).astype(np.uint8)


def figura(im):
    m = (im.min(2) > 225).astype(np.uint8)
    cv2.floodFill(m, None, (0, 0), 2)
    return cv2.GaussianBlur(mayor(cv2.erode((m != 2).astype(np.uint8), np.ones((3, 3), np.uint8)) * 255), (3, 3), 0)


def con_alfa(im, alfa):
    a = alfa.astype(np.float32)[..., None] / 255
    return np.dstack([im * a, a])


def llevar(rgba, sitio, caja):
    """Del dibujo a la caja de Hemi (color multiplicado por su alfa, al triple de tamaño)."""
    kx, ky, (ox, oy), (hx, hy) = sitio
    g = PX * FINO
    M = np.float32([[kx * g, 0, (hx - ox * kx - caja[0]) * g], [0, ky * g, (hy - oy * ky - caja[1]) * g]])
    return cv2.warpAffine(rgba, M, (caja[2] * g, caja[3] * g), flags=cv2.INTER_CUBIC).clip(0, 255)


def encima(abajo, arriba):
    return arriba + abajo * (1 - arriba[..., 3:].clip(0, 1))


def guardar(nombre, p):
    p = cv2.resize(p, None, fx=1 / FINO, fy=1 / FINO, interpolation=cv2.INTER_AREA)
    out = np.dstack([p[..., :3] / np.maximum(p[..., 3:], 1e-3), p[..., 3] * 255]).clip(0, 255).astype(np.uint8)
    f = os.path.join(RAIZ, 'img/accesorios', nombre + '.webp')
    cv2.imwrite(f, out, [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'  {nombre}.webp {out.shape[1]}x{out.shape[0]} {os.path.getsize(f) / 1024:.1f} KB')


def brillos(zonas, forma):
    """Las zonas que brillan, sacadas de su cuadro (calzan al píxel con el dibujo) y con borde difuminado."""
    p = np.zeros((1024, 1024, 4), np.float32)
    for cuadro, (x, y, rx, ry) in zonas:
        m = np.zeros((1024, 1024), np.uint8)
        cv2.ellipse(m, (x, y), (rx, ry), 0, 0, 360, 255, -1)
        p = encima(p, con_alfa(leer(cuadro), np.minimum(cv2.GaussianBlur(m, (0, 0), 5), forma)))
    return p


def banda_lisa(im, alfa):
    """La banda sin el nudo: entre las columnas LISO se pasa de una a otra, de borde a borde."""
    im, alfa = im.copy(), alfa.copy()
    a, b = LISO
    orillas = [np.nonzero(alfa[:, x] > 128)[0][[0, -1]] for x in LISO]
    for x in range(a, b + 1):
        t = (x - a) / (b - a)
        y0, y1 = [round((1 - t) * orillas[0][i] + t * orillas[1][i]) for i in (0, 1)]
        filas = np.linspace(0, 1, y1 - y0 + 1)
        lados = [im[np.round(o[0] + filas * (o[1] - o[0])).astype(int), c] for o, c in zip(orillas, LISO)]
        alfa[:, x] = 0
        alfa[y0:y1 + 1, x] = 255
        im[y0:y1 + 1, x] = (1 - t) * lados[0] + t * lados[1]
    return im, alfa


if __name__ == '__main__':
    base = leer('bufanda')
    a = figura(base)
    lazo, cola = np.minimum(a, poligono(CONTORNO_LAZO)), np.minimum(a, poligono(CONTORNO_COLA))
    cola[lazo > 0] = 0
    cola = mayor(cola)
    banda = np.where(poligono(HUECO) > 0, 0, a).astype(np.uint8)
    banda[470:, :440] = 0
    banda = llevar(con_alfa(*banda_lisa(base, banda)), BANDA, BUFANDA)
    # Termina en el borde del cuerpo, con su línea oscura alrededor
    g = PX * FINO
    cuerpo = np.zeros(banda.shape[:2], np.uint8)
    x, y, rx, ry = CUERPO
    cv2.ellipse(cuerpo, (round((x - BUFANDA[0]) * g), round((y - BUFANDA[1]) * g)), (round(rx * g), round(ry * g)), 0, 0,
                360, 255, -1)
    forma = mayor(((banda[..., 3] > 0.5) & (cuerpo > 0)).astype(np.uint8) * 255)
    # Sin el pico del doblez izquierdo y con las orillas parejas
    forma = cv2.morphologyEx(forma, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9 * g, 9 * g)))
    forma = (cv2.GaussianBlur(forma, (0, 0), 6) > 127).astype(np.uint8)
    dentro = cv2.erode(forma, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * round(1.3 * g) + 1,) * 2))
    color = banda[..., :3] / np.maximum(banda[..., 3:], 1e-3)
    color[dentro == 0] = (20, 12, 12)
    banda = np.dstack([color * forma[..., None], forma]).astype(np.float32)
    guardar('bufanda', encima(banda, llevar(con_alfa(base, lazo), LAZO, BUFANDA)))
    luz = llevar(brillos(ESTRELLA, a), BANDA, BUFANDA) * dentro[..., None]
    guardar('bufanda-brillo', encima(luz, llevar(brillos(LUNA, lazo), LAZO, BUFANDA)))
    guardar('bufanda-puntas', llevar(con_alfa(base, cola), COLA, PUNTAS))
    guardar('bufanda-puntas-brillo', llevar(brillos(ESTRELLAS_COLA, cola), COLA, PUNTAS))
    print(f'BUFANDA_IMG = {list(BUFANDA)}; PUNTAS_IMG = {list(PUNTAS)}; ondea en {NUDO}')
