# Recorta el ambo de sala de operaciones y lo acomoda al cuerpo de Hemi: ambo, manga, guantes de látex y «plac».
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/ambo.py
# Imprime las cajas [x, y, ancho, alto] de LATEX y PLAC_IMG para js/mascota.js, en unidades de Hemi y desde la muñeca.
# El ambo usa la caja de la bata (BATA_CAFE_IMG) y la manga, MANGA_IMG.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/ambo-operaciones')
PX, FINO = 6, 3  # píxeles por unidad de Hemi; se trabaja al triple y se achica al final
G = PX * FINO
LINEA = (26, 28, 43)  # el contorno de Hemi (BGR)
BATA = (46, 120, 144, 66)  # caja de salida en Hemi: x, y, ancho, alto
# La tela se aplasta por tramos: arriba, hombro, ribete del cuello (dos puntos) y borde de abajo (alto en el dibujo y en Hemi)
ANCHO = 0.2
ALTOS = ([280, 303, 480, 510, 738], [127.5, 130, 146, 150.5, 181])
# Borde a la medida de Hemi, del hombro al centro (curvas de Bézier); el otro lado va en espejo
BORDE = [((54.5, 129), (54.5, 136), (56.5, 142), (58.5, 147)), ((58.5, 147), (61, 162), (72, 172), (88, 177)),
         ((88, 177), (98, 180), (108, 181), (118, 181))]
# El bolsillo va con su propia escala, sin aplastarse: escala, punto del dibujo y punto en Hemi
BOLSILLO = (0.13, (361, 681), (90, 173.6))
FORMA_BOLSILLO = [(271, 531), (451, 531), (447, 645), (432, 668), (403, 681), (319, 681), (290, 668), (276, 645)]
MANGA = (-6, -11, 24, 22)  # la base (hombro) en x = 0 y el brazo hacia +x, como la del polo
# Guantes: escala y punto del dibujo que cae en la muñeca. Engrosar: el contorno, para que se vea en chico (píxeles)
GUANTES = {'guante': (0.055, (484, 700), 16), 'guante-estira': (0.055, (484, 700), 16), 'plac': (0.062, (512, 512), 9)}


def leer(n):
    """Con el color multiplicado por su alfa, para que lo transparente no manche los bordes."""
    im = cv2.imread(os.path.join(REF, n + '.webp'), cv2.IMREAD_UNCHANGED).astype(np.float32)
    im[..., :3] *= im[..., 3:] / 255
    return im


def guardar(nombre, p, achica=1 / FINO):
    p = cv2.resize(p, None, fx=achica, fy=achica, interpolation=cv2.INTER_AREA)
    p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    f = os.path.join(RAIZ, 'img/accesorios', nombre + '.webp')
    cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'  {nombre}.webp {p.shape[1]}x{p.shape[0]} {os.path.getsize(f) / 1024:.1f} KB')


def en_caja(puntos, caja):
    return np.round((np.asarray(puntos, float) - caja[:2]) * G * 16).astype(np.int32)


def linea(p, puntos, caja, grosor, cerrada=False):
    m = np.zeros(p.shape[:2], np.uint8)
    cv2.polylines(m, [en_caja(puntos, caja)], cerrada, 255, round(grosor * G), cv2.LINE_AA, 4)
    a = m[..., None] / 255
    p[:] = p * (1 - a) + np.array([*LINEA, 255], np.float32) * a


def poner(p, im, k, o, h):
    M = np.float32([[k * G, 0, (h[0] - o[0] * k - BATA[0]) * G], [0, k * G, (h[1] - o[1] * k - BATA[1]) * G]])
    w = cv2.warpAffine(im, M, p.shape[1::-1], flags=cv2.INTER_AREA)
    p[:] = p * (1 - w[..., 3:] / 255) + w


def curva(tramos):
    t = np.linspace(0, 1, 40)[:, None]
    return np.vstack([(1 - t) ** 3 * a + 3 * t * (1 - t) ** 2 * b + 3 * t * t * (1 - t) * c + t ** 3 * d
                      for a, b, c, d in np.array(tramos, float)])


def ambo(im):
    # Tela sin el bolsillo (se rellena de lado a lado) ni las mangas
    tela = im.copy()
    for y in range(524, 690):
        tela[y, 262:462] = np.linspace(tela[y, 261], tela[y, 462], 200)
    yy, xx = np.indices(tela.shape[:2])
    lado = np.interp(yy, [303, 1023], [199, 120])
    tela *= ((xx > lado) & (xx < 1023 - lado))[..., None]
    alto, ancho = BATA[3] * G, BATA[2] * G
    x, y = BATA[0] + np.arange(ancho) / G, BATA[1] + np.arange(alto) / G
    mx = np.tile((512 + (x - 118) / ANCHO).astype(np.float32), (alto, 1))
    my = np.tile(np.interp(y, ALTOS[1], ALTOS[0], left=0, right=1023).astype(np.float32)[:, None], (1, ancho))
    p = cv2.remap(tela, mx, my, cv2.INTER_CUBIC).clip(0, 255)
    # Bajo el cuello, la tela del dibujo se estira hacia los lados y la forma la pone la curva
    dentro = cv2.erode((p[..., 3] > 250).astype(np.uint8), np.ones((61, 61), np.uint8))
    for j in np.where(y > 150)[0]:
        v = np.where(dentro[j])[0]
        if len(v):
            p[j, : v[0]], p[j, v[-1] :] = p[j, v[0]].copy(), p[j, v[-1]].copy()
        else:
            p[j] = p[j - 1]
    medio = curva(BORDE)
    borde = np.vstack([medio, (medio * [-1, 1] + [236, 0])[::-1]])
    forma = np.zeros(p.shape[:2], np.uint8)
    cv2.fillPoly(forma, [np.round((np.vstack([borde, [(182, 121), (54, 121)]]) - BATA[:2]) * G).astype(np.int32)], 1)
    p *= forma[..., None]
    c = max(cv2.findContours((p[..., 3] > 128).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0],
            key=cv2.contourArea)[:, 0]
    linea(p, (c[::4] + 0.5) / G + BATA[:2], BATA, 2, True)
    bolsillo = cv2.fillPoly(np.zeros(im.shape[:2], np.uint8), [np.int32(FORMA_BOLSILLO)], 1)
    poner(p, im * bolsillo[..., None], *BOLSILLO)
    guardar('ambo', p)


def manga(im):
    H = cv2.getPerspectiveTransform(
        np.float32([(826, 308), (850, 410), (938, 300), (926, 402)]),
        np.float32((np.array([(-3, -8.6), (-3, 8.6), (15.5, -7.8), (15.5, 7.8)]) - MANGA[:2]) * G))
    p = cv2.warpPerspective(im, H, (MANGA[2] * G, MANGA[3] * G), flags=cv2.INTER_CUBIC,
                            borderMode=cv2.BORDER_REPLICATE).clip(0, 255)
    hombro = [(-1 - 3.2 * np.sin(t), -8.6 * np.cos(t)) for t in np.linspace(0, np.pi, 30)]
    lados = [(-1, -8.6), (15.5, -7.8), (16.3, 0), (15.5, 7.8), (-1, 8.6)]
    a = np.zeros(p.shape[:2], np.uint8)
    cv2.fillPoly(a, [en_caja(hombro + lados[::-1], MANGA)], 255, cv2.LINE_AA, 4)
    p[..., 3] = 255
    p *= a[..., None] / 255
    linea(p, hombro, MANGA, 1.4)
    linea(p, lados, MANGA, 2.3)
    guardar('ambo-manga', p)


def guante(n):
    k, (ox, oy), grosor = GUANTES[n]
    im = leer(n)
    if n == 'guante-estira':  # sin las rayitas sueltas: el movimiento lo pone el «plac»
        im[870:, :275] = im[868:, 746:] = 0
        im[925:] = 0
    borde = cv2.dilate(im[..., 3], cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * grosor + 1,) * 2))[..., None]
    im += np.array([*LINEA, 255], np.float32) * (borde / 255) * (1 - im[..., 3:] / 255)
    x, y, w, h = cv2.boundingRect((im[..., 3] > 8).astype(np.uint8))
    guardar(n, im[y:y + h, x:x + w], k * PX)
    print(n, [round(float(v) * k, 1) for v in (x - ox, y - oy, w, h)])


base = leer('ambo')
ambo(base)
manga(base)
for n in GUANTES:
    guante(n)
