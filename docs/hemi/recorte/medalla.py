# Recorta la medalla de platino (imagen 39) y las caras de mewing (35, guiño del video, 56, 55) y las pasa a las
# medidas de Hemi. Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/medalla.py medalla|caras
# Imprime las filas para js/mascota.js: MEDALLA_IMG y CARA_IMG = [x, y, ancho, alto] en unidades de Hemi.
import sys, os
import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/medalla-platino')
PX = 4  # píxeles por unidad de Hemi
CU = (118, 106, 70, 66)  # cuerpo: cx, cy, rx, ry
# PIEL de js/mascota.js, en BGR
PIEL = {
    'normal': dict(cuerpo='#E3271F', sombra='#B5171A', hondo='#D42119'),
    'hierro': dict(cuerpo='#B0141C', sombra='#7D0E15', hondo='#A2121A'),
    'palido': dict(cuerpo='#ECA9A4', sombra='#D38C86', hondo='#E59F99'),
    'blanco': dict(cuerpo='#F5EFE6', sombra='#DACEBF', hondo='#EEE6DA'),
}
PIEL = {s: {k: np.array([int(v[i:i + 2], 16) for i in (5, 3, 1)], float) for k, v in p.items()} for s, p in PIEL.items()}

# ---------- Caras ----------
# Ojos (centro del iris; en el guiño, el del ojo cerrado) en píxeles de cada referencia. Todas se escalan como
# la 35 (ESC: el ancho del cuerpo de la referencia pasa a los 140 de Hemi) y quedan con los ojos a la altura de
# los de Hemi (y 90), centrados en x 118.
ESC = 0.2
CARAS = {
    'normal': dict(ref='35', ojos=((617, 719), (818, 721)), boca=(702, 888)),  # boca: centro de los labios
    'guino': dict(ref='guino', ojos=((880, 383), (1062, 385))),  # cuadro de 1920 x 1080: otra escala
    'cansado': dict(ref='56', ojos=((615, 730), (825, 728))),
    'agotado': dict(ref='55', ojos=((615, 725), (828, 733))),
    # Estas tres calzan píxel a píxel con la 35: mismos puntos (la enojada, 12 px más abajo para subir la cara: su
    # barbilla es más larga y la línea se desvanecía)
    'triste': dict(ref='triste', ojos=((617, 719), (818, 721))),
    'enojado': dict(ref='enojado', ojos=((617, 731), (818, 733))),
    'dormido': dict(ref='dormido', ojos=((617, 719), (818, 721))),
}
CAJA = (70, 50, 98, 124)  # x, y, ancho, alto de las caras en unidades
# Contorno de la cara (frente, mejillas y mandíbula), en unidades: lo de fuera es cuerpo y se desvanece.
CONTORNO = [(118, 55), (98, 58), (84, 67), (77, 81), (75.5, 99), (78, 116), (83, 132), (90, 147), (101, 160),
            (114, 168), (125, 167.5), (138, 159), (151, 146), (158, 129), (161.5, 111), (162, 94), (158.5, 77),
            (150, 65), (136, 58)]
# Lo que no se recolorea (dentro de la boca abierta: dientes, lengua), en píxeles de la referencia.
BOCA = {'cansado': (640, 905, 805, 1000), 'agotado': (615, 900, 800, 1090), 'enojado': (610, 870, 825, 1010)}
# 56: la mano en la frente y la nube del resoplido se pintan con piel; la línea de la mandíbula que tapaba la
# nube se continúa (en píxeles de la 56).
MANO = np.array([(430, 500), (700, 500), (690, 600), (650, 628), (600, 640), (555, 662), (430, 700)])
NUBE = (465, 935, 625, 1072)

# triste: la mano que tapa la mejilla, la lágrima que salta y la gota de la mandíbula se cambian por el mismo trozo
# de la dormida. La lágrima izquierda se vuelve a poner: el tramo bajo el dedo es el suyo (GOTA) y el que tapaba el
# dedo une la fila de arriba con la de abajo (y, primera columna).
MANO_TRISTE = np.array([(430, 700), (527, 700), (531, 767), (612, 767), (612, 812), (590, 822), (587, 915),
                        (603, 935), (603, 1010), (430, 1010)])
GOTA = np.array([(559, 811), (576, 811), (576, 828), (580, 843), (580, 855), (575, 862), (568, 861), (565, 850),
                 (565, 838), (561, 826)])
DEDO = ((763, 567), (812, 559))
LAGRIMA = 19  # ancho de la lágrima con su línea
# enojado: la vena chica de la sien queda en el borde de la cara y saldría cortada
VENA = (596, 549, 638, 570)


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def guardar(rel, im):
    out = os.path.join(RAIZ, rel)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    cv2.imwrite(out, np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    return os.path.getsize(out) // 1024


def malla(caja):
    x0, y0, w, h = caja
    yy, xx = np.mgrid[0:h * PX, 0:w * PX].astype(float)
    return xx / PX + x0, yy / PX + y0


def a_caja(caja, M):
    """M (2x3) lleva píxeles de la referencia a unidades; devuelve la que los lleva a píxeles de la caja."""
    x0, y0 = caja[:2]
    return PX * (M - np.array([[0, 0, x0], [0, 0, y0]], float))


def alinear(ojos, esc):
    """Semejanza que lleva el punto medio de los ojos a (118, 90), con los ojos en horizontal."""
    o = np.array(ojos, float)
    d = o[1] - o[0]
    th = -np.arctan2(d[1], d[0])
    R = esc * np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
    return np.hstack([R, (np.array([118, 90]) - R @ o.mean(0))[:, None]])


def piel_de(im, zona):
    x0, y0, x1, y1 = zona
    hsv = cv2.cvtColor(im[y0:y1, x0:x1], cv2.COLOR_BGR2HSV).reshape(-1, 3)
    ok = ((hsv[:, 0] < 8) | (hsv[:, 0] > 172)) & (hsv[:, 1] > 150) & (hsv[:, 2] > 200)
    return np.median(im[y0:y1, x0:x1].reshape(-1, 3)[ok].astype(float), 0)


def sin_morado(im, piel):
    """La cinta que roza la mandíbula en las referencias pasa a piel (si no, quedaría morado en el borde)."""
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    m = (hsv[..., 0] >= 118) & (hsv[..., 0] <= 165) & (hsv[..., 1] > 45)
    m = cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    im[m] = piel
    return im


def limpiar_56(im, piel):
    cv2.fillPoly(im, [MANO], piel.tolist())
    x0, y0, x1, y1 = NUBE
    z = im[y0:y1, x0:x1]
    hsv = cv2.cvtColor(z, cv2.COLOR_BGR2HSV)
    nube = (hsv[..., 1] < 110) | ((hsv[..., 0] > 90) & (hsv[..., 0] < 130))  # blanco, gris azulado y su borde
    nube = cv2.morphologyEx(nube.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    nube = cv2.dilate(nube, np.ones((7, 7), np.uint8)) > 0
    z[nube] = piel
    # la línea de la mandíbula sigue por donde estaba la nube
    oscuro = (cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 2] < 90)
    ys = [y for y in range(y0 - 40, y1 + 40) if y < y0 or y >= y1]
    pts = []
    for y in ys:
        xs = np.nonzero(oscuro[y, 540:640])[0]
        if len(xs):
            pts.append((540 + xs.mean(), y))
    if len(pts) > 10:
        p = np.array(pts)
        c = np.polyfit(p[:, 1], p[:, 0], 2)
        linea = np.array([(np.polyval(c, y), y) for y in range(y0 - 5, y1 + 5)], np.int32)
        cv2.polylines(im, [linea], False, (20, 15, 45), 11, cv2.LINE_AA)
    return im


def limpiar_triste(im, piel):
    def zona(pts, borde):
        m = np.zeros(im.shape[:2], np.uint8)
        cv2.fillPoly(m, [pts], 255)
        return cv2.GaussianBlur(m, (0, 0), borde)[..., None] / 255.0

    # aquí y no en sin_morado: el gris de las lágrimas cuenta como morado; solo la cinta es una mancha grande
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    m = ((hsv[..., 0] >= 118) & (hsv[..., 0] <= 165) & (hsv[..., 1] > 45)).astype(np.uint8)
    _, grupo, datos, _ = cv2.connectedComponentsWithStats(m)
    cinta = (datos[:, cv2.CC_STAT_AREA] > 3000)[grupo] & (m > 0)
    limpia = im.copy()
    limpia[cv2.dilate(cinta.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0] = piel
    a = zona(MANO_TRISTE, 1.5)
    out = sin_morado(leer('dormido'), piel) * a + limpia * (1 - a)
    a = zona(GOTA, 0.7)
    out = im * a + out * (1 - a)
    (y0, x0), (y1, x1) = DEDO
    for y in range(y0, y1 + 1):
        t = (y - y0) / (y1 - y0)
        x = x0 * (1 - t) + x1 * t
        fila = im[y0, x0:x0 + LAGRIMA] * (1 - t) + im[y1, x1:x1 + LAGRIMA] * t
        xs = np.arange(int(np.ceil(x)), int(x) + LAGRIMA)
        out[y, xs] = np.stack([np.interp(xs - x, np.arange(LAGRIMA), fila[:, k]) for k in range(3)], 1)
    return out.astype(np.uint8)


def cara_alineada(nombre):
    """Cara en la caja (BGR, piel de la referencia) y su color de piel."""
    cfg = CARAS[nombre]
    im = leer(cfg['ref'])
    if nombre == 'guino':
        # El guiño es la cara de frente con el ojo y la ceja del cuadro del video, a su color y a su escala.
        base, piel = cara_alineada('normal')
        o35 = np.array(CARAS['normal']['ojos'], float)
        og = np.array(cfg['ojos'], float)
        im = im.astype(float)
        im *= piel / piel_de(im.astype(np.uint8), (800, 300, 1150, 600))
        im = sin_morado(np.clip(im, 0, 255).astype(np.uint8), piel)
        esc = ESC * np.hypot(*(o35[1] - o35[0])) / np.hypot(*(og[1] - og[0]))
        M = a_caja(CAJA, alinear(og, esc))
        g = cv2.warpAffine(im, M, (CAJA[2] * PX, CAJA[3] * PX), flags=cv2.INTER_AREA, borderValue=(255, 255, 255))
        xx, yy = malla(CAJA)
        r = np.sqrt(((xx - 97) / 17) ** 2 + ((yy - 84) / 13) ** 2)
        a = np.clip((1 - r) / 0.3, 0, 1)[..., None]
        return (g * a + base * (1 - a)).astype(np.uint8), piel
    piel = piel_de(im, (500, 600, 950, 1000))
    if nombre == 'cansado':
        im = limpiar_56(im, piel)
    if nombre == 'enojado':
        x0, y0, x1, y1 = VENA
        im[y0:y1, x0:x1] = piel
    im = limpiar_triste(im, piel) if nombre == 'triste' else sin_morado(im, piel)
    M = a_caja(CAJA, alinear(cfg['ojos'], ESC))
    c = cv2.warpAffine(im, M, (CAJA[2] * PX, CAJA[3] * PX), flags=cv2.INTER_AREA, borderValue=(255, 255, 255))
    return c, piel


def boca_fija(nombre):
    """Peso 0 donde no se recolorea: el hueco de la boca abierta (relleno del contorno oscuro de los labios)."""
    w = np.ones((CAJA[3] * PX, CAJA[2] * PX), np.float32)
    if nombre not in BOCA:
        return w
    cfg = CARAS[nombre]
    im = leer(cfg['ref'])
    x0, y0, x1, y1 = BOCA[nombre]
    oscuro = (cv2.cvtColor(im[y0:y1, x0:x1], cv2.COLOR_BGR2HSV)[..., 2] < 110).astype(np.uint8)
    cs, _ = cv2.findContours(oscuro, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = np.zeros(im.shape[:2], np.uint8)
    cv2.drawContours(m[y0:y1, x0:x1], [max(cs, key=cv2.contourArea)], -1, 255, -1)
    M = a_caja(CAJA, alinear(cfg['ojos'], ESC))
    m = cv2.warpAffine(m, M, (CAJA[2] * PX, CAJA[3] * PX), flags=cv2.INTER_AREA)
    return 1 - cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), PX * 0.6)


def campo(sal, xx, yy):
    """Color del cuerpo de Hemi debajo de la cara (cuerpoHemi sin brillos ni líneas)."""
    p = PIEL[sal]
    f = np.empty(xx.shape + (3,))
    f[:] = p['sombra']
    f[((xx - CU[0] + 7) / (CU[2] + 1)) ** 2 + ((yy - CU[1] + 8) / (CU[3] + 1)) ** 2 <= 1] = p['cuerpo']
    hoyo = (xx - 118) ** 2 + (yy - 109) ** 2 <= 42 ** 2
    f[hoyo] = p['sombra']
    f[hoyo & ((xx - 121.5) ** 2 + (yy - 113.5) ** 2 <= 42 ** 2)] = p['hondo']
    return cv2.GaussianBlur(f, (0, 0), PX)


def adentro():
    """Distancia (en unidades) hacia dentro del contorno de la cara; negativa fuera."""
    m = np.zeros((CAJA[3] * PX, CAJA[2] * PX), np.uint8)
    pts = ((np.array(CONTORNO) - CAJA[:2]) * PX).astype(np.int32)
    cv2.fillPoly(m, [pts], 1)
    return (cv2.distanceTransform(m, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - m, cv2.DIST_L2, 5)) / PX


def recolorear(c, piel, T, w):
    """Cada píxel es piel*a + blanco*b + resto: la piel pasa a T (por píxel); el resto (ojos, líneas) no cambia."""
    f = c.reshape(-1, 3).astype(float)
    A = np.stack([piel, [255.0] * 3], 1)
    ab = np.linalg.lstsq(A, f.T, rcond=None)[0].T.clip(0, None)
    resto = f - ab @ A.T
    out = ab[:, :1] * T.reshape(-1, 3) + ab[:, 1:] * 255 + resto
    w = w.reshape(-1, 1)
    return (out * w + f * (1 - w)).reshape(c.shape)


def caras():
    xx, yy = malla(CAJA)
    d = adentro()
    alfa = np.clip((d + 1) / 3, 0, 1)  # opaca desde 2 unidades dentro del contorno; nada a 1 fuera
    nucleo = np.clip((d - 1) / 4, 0, 1)[..., None]  # dentro, el rojo de la depresión; en el borde, el del cuerpo
    for nombre in CARAS:
        c, piel = cara_alineada(nombre)
        w = boca_fija(nombre)
        for sal, p in PIEL.items():
            T = campo(sal, xx, yy) * (1 - nucleo) + p['hondo'] * nucleo
            out = np.dstack([recolorear(c, piel, T, w), alfa * 255])
            kb = guardar(f'img/caras/mewing-{nombre}-{sal}.webp', out)
            print(f'  mewing-{nombre}-{sal}.webp {kb} KB')
    print(f'CARA_IMG = [{CAJA[0]}, {CAJA[1]}, {CAJA[2]}, {CAJA[3]}]')
    n = CARAS['normal']
    bx, by = alinear(n['ojos'], ESC) @ [*n['boca'], 1]
    print(f'BOCA_MEWING = [{bx:.1f}, {by:.1f}]')


# ---------- Medalla ----------
DISCO = ((1000, 1400), 490)  # centro y radio del disco en la 39 (2000 x 2000)
ASA = 810  # y de lo más alto del asa en la 39
DIAMETRO = 30  # diámetro del disco en Hemi
ASA_Y = 168  # y del asa en Hemi (la medalla cuelga bajo el cuerpo, entre las piernas)
# Tiras de la cinta en la 39: dos puntos del eje (tramo que no tapa la otra tira) y su ancho
TIRAS = {'izq': ((570, 0), (814, 540), 234), 'der': ((1430, 0), (1180, 540), 232)}
# En Hemi: la cinta nace en el borde del cuerpo, a los lados de la cara, y baja al asa por fuera de la mandíbula
DESTINO = {'izq': ((44, 106), (114.5, 171)), 'der': ((192, 108), (121.5, 171))}
ANCHO = 8
MCAJA = (40, 98, 156, 110)


def fondo_fuera(im):
    """Alfa: lo que no es el fondo blanco (con los huecos claros de dentro rellenos)."""
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    m = ((hsv[..., 1] > 25) | (hsv[..., 2] < 235)).astype(np.uint8)
    lleno = m.copy()
    cv2.floodFill(lleno, np.zeros((m.shape[0] + 2, m.shape[1] + 2), np.uint8), (0, 0), 2)
    return ((lleno != 2) * 255).astype(np.uint8)


def medalla():
    im = leer('39')
    a = fondo_fuera(im)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    morado = (hsv[..., 0] >= 118) & (hsv[..., 0] <= 165) & (hsv[..., 1] > 45)
    s = DIAMETRO / (2 * DISCO[1])
    W, H = MCAJA[2] * PX, MCAJA[3] * PX
    lienzo = np.zeros((H, W, 4), float)

    def poner(capa, alfa):
        al = alfa[..., None] / 255.0
        lienzo[..., :3] = capa * al + lienzo[..., :3] * (1 - al)
        lienzo[..., 3] = alfa + lienzo[..., 3] * (1 - alfa / 255.0)

    # Disco y asa (sin la cinta), colgando bajo el cuerpo
    disco = a.copy()
    disco[:ASA - 10] = 0
    disco[morado] = 0
    M = np.array([[s, 0, 118 - s * DISCO[0][0]], [0, s, ASA_Y - s * ASA]])
    M = a_caja(MCAJA, M)
    poner(cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_AREA).astype(float),
          cv2.warpAffine(disco, M, (W, H), flags=cv2.INTER_AREA).astype(float))
    xx, yy = malla(MCAJA)
    barra = ASA_Y + 35 * s * 2  # borde de abajo de la barra del asa
    dentro = ((xx - CU[0]) / (CU[2] - 2)) ** 2 + ((yy - CU[1]) / (CU[3] - 2)) ** 2 <= 1
    for lado in ('izq', 'der'):  # la izquierda va detrás, como en la 39
        (A, B, ancho) = TIRAS[lado]
        A, B = np.array(A, float), np.array(B, float)
        u = (B - A) / np.hypot(*(B - A))
        n = np.array([-u[1], u[0]])
        tira = np.zeros(a.shape, np.uint8)
        cv2.fillPoly(tira, [np.array([A + n * ancho / 2, B + n * ancho / 2, B - n * ancho / 2,
                                      A - n * ancho / 2], np.int32)], 255)
        tira = np.minimum(tira, a)
        P, Q = (np.array(p, float) for p in DESTINO[lado])
        v = (Q - P) / np.hypot(*(Q - P))
        m = np.array([-v[1], v[0]])
        src = np.float32([A, B, A + n * ancho / 2])
        dst = np.float32([P, Q, P + m * ANCHO / 2])
        M = a_caja(MCAJA, cv2.getAffineTransform(src, dst))
        alfa = cv2.warpAffine(tira, M, (W, H), flags=cv2.INTER_AREA).astype(float)
        alfa[~dentro & (np.abs(xx - 118) >= 9)] = 0  # fuera del cuerpo se corta, salvo donde entra al asa
        alfa[yy > barra] = 0
        poner(cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_AREA).astype(float), alfa)
    out = np.dstack([lienzo[..., :3], lienzo[..., 3]]).astype(np.uint8)
    ys, xs = np.nonzero(out[..., 3] > 0)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    kb = guardar('img/logros/medalla-platino.webp', out[y0:y1, x0:x1])
    x, y = MCAJA[0] + x0 / PX, MCAJA[1] + y0 / PX
    print(f'MEDALLA_IMG = [{x:.2f}, {y:.2f}, {(x1 - x0) / PX:.2f}, {(y1 - y0) / PX:.2f}]  // {kb} KB')


if __name__ == '__main__':
    {'medalla': medalla, 'caras': caras}[sys.argv[1]]()
