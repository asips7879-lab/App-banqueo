# Arma el fondo vivo de Cachimbo (img/fondos/cachimbo/) con las láminas de Jorge: separa el cielo del campus, saca lo que
# va por delante de la gente (farol, árbol, jardinera), recorta a los personajes sin piernas y dibuja su ciclo de pasos.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/campus.py
# Imprime la fila de cada grupo para js/fondos.js: [ancho, alto, dónde empiezan las piernas, cuánto avanza por ciclo], en píxeles.
import os
import sys
import cv2
import numpy as np
from skimage.segmentation import watershed

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
SAL = os.path.join(RAIZ, 'img/fondos/cachimbo')
Z = 4  # todo se corta y se dibuja 4 veces más grande, para que el borde quede suave
CUADROS = 12  # del ciclo de pasos (js/fondos.js)
TINTA = (24, 18, 22)  # contorno (BGR)

# `voltea`: los que en la lámina miran a la izquierda ('todo' el grupo, o cuáles), para que todos salgan mirando a la derecha
# y nadie camine de espaldas; js/fondos.js los voltea cuando van a la izquierda.
# contorno a mano (el borde exacto lo busca `silueta` en la línea negra) y trazos por dentro de lo delgado
GRUPOS = {
    'espinosa': dict(voltea=(1,), lamina='gente-izquierda', caja=(780, 1165, 1025, 1372), cuerpos=[
        ([(75,14),(84,27),(101,33),(113,30),(117,45),(120,60),(129,69),(124,82),(118,97),(118,108),(124,117),(131,126),(135,139),(129,143),(122,138),(117,128),(116,140),(118,154),(111,155),(104,160),(89,164),(80,168),(76,174),(70,167),(58,164),(48,164),(41,168),(36,161),(20,158),(26,143),(25,139),(15,139),(8,133),(4,122),(8,106),(10,90),(17,80),(28,74),(28,70),(19,64),(24,58),(31,56),(36,46),(38,40),(35,31),(52,29),(66,26)],
         [[(120,121),(129,137)],[(75,20),(75,35)],[(110,35),(105,42)],[(76,168),(76,160)],[(26,155),(36,150)],[(13,100),(12,125)]]),
        ([(183,18),(200,22),(210,34),(216,50),(217,78),(223,86),(229,104),(233,130),(230,137),(221,143),(216,144),(214,150),(205,153),(180,155),(160,153),(149,149),(143,141),(143,131),(136,134),(130,126),(131,119),(138,103),(145,88),(147,80),(147,50),(153,35),(165,23)],
         [[(143,98),(135,122),(139,128)],[(219,90),(225,120),(218,137)]])],
        piernas=[((55,159),(90,158),199,(206,160,176),8),((166,148),(193,149),191,(160,190,125),8)]),
    'amarillos': dict(voltea='todo', lamina='gente-torre', caja=(1150, 1245, 1375, 1390), cuerpos=[
        ([(58,10),(63,24),(74,30),(90,21),(87,35),(92,45),(106,43),(97,52),(97,58),(105,66),(97,70),(92,75),(97,85),(104,94),(103,101),(98,104),(93,100),(91,94),(84,98),(72,97),(62,99),(54,97),(44,95),(36,93),(28,91),(26,83),(16,87),(13,81),(22,73),(18,62),(22,56),(10,48),(24,46),(26,42),(19,29),(31,35),(35,33),(37,21),(46,27),(53,26)],
         [[(86,79),(96,92),(99,97)],[(58,16),(58,30)],[(87,26),(80,34)],[(100,45),(90,50)],[(100,66),(92,64)],[(18,82),(28,74)],[(15,49),(28,52)],[(22,32),(33,42)],[(39,25),(42,34)]]),
        ([(169,19),(171,34),(180,40),(195,35),(189,46),(190,53),(203,56),(205,64),(209,80),(209,92),(203,101),(193,105),(184,105),(184,108),(176,109),(168,113),(150,113),(139,109),(128,106),(121,101),(110,102),(103,98),(104,88),(110,82),(117,79),(114,73),(106,65),(109,60),(119,61),(116,47),(126,49),(131,43),(130,29),(139,38),(150,36),(159,34)],
         [[(117,84),(107,93),(115,97)],[(168,24),(164,38)],[(190,38),(182,45)],[(133,34),(137,44)],[(119,50),(126,55)],[(111,62),(118,66)],[(172,82),(185,92),(192,92)],[(197,62),(205,85)]])],
        piernas=[((43,91),(69,94),125,(88,160,226),7),((138,105),(167,107),138,(80,150,224),7)]),
    'gorra': dict(voltea=(1,), lamina='gente-centro', caja=(530, 1135, 730, 1280), cuerpos=[
        ([(50,13),(66,17),(88,24),(89,32),(82,34),(85,40),(95,50),(97,63),(95,78),(99,84),(105,92),(103,99),(97,99),(91,90),(90,97),(82,106),(70,109),(60,110),(48,107),(38,104),(31,98),(25,103),(17,102),(9,91),(10,72),(12,62),(22,58),(24,46),(33,38),(34,25),(40,16)],
         [[(94,83),(101,93)]]),
        ([(142,29),(160,32),(175,45),(184,62),(186,72),(194,82),(192,97),(183,102),(172,102),(165,105),(150,108),(138,107),(125,102),(115,92),(111,83),(110,78),(109,65),(115,47),(126,35)], [])],
        piernas=[((46,103),(72,104),136,(200,220,228),7),((135,103),(159,103),133,(30,26,160),7)]),
    'banca': dict(lamina='gente-torre', caja=(915, 1160, 1115, 1340), sentados=True, cuerpos=[
        ([(53,20),(70,25),(80,37),(83,70),(84,80),(90,88),(95,96),(92,99),(85,94),(87,110),(84,123),(74,130),(56,133),(36,131),(22,124),(18,112),(14,100),(2,95),(0,75),(6,64),(20,62),(20,45),(26,32),(38,23)],
         [[(84,84),(91,94)],[(8,75),(8,90)]]),
        ([(133,16),(146,19),(160,21),(165,40),(171,75),(183,83),(183,105),(176,116),(165,118),(150,121),(130,120),(116,117),(106,116),(96,110),(95,95),(98,75),(104,50),(112,30),(122,20)], [])],
        piernas=[((56,128),(78,124),168,(208,150,160),8),((143,117),(171,112),153,(110,160,215),7)]),
    'azul': dict(lamina='gente-izquierda', caja=(455, 1085, 575, 1222), cuerpos=[
        ([(39,19),(49,24),(54,35),(55,60),(57,88),(52,99),(42,103),(28,102),(19,98),(17,92),(9,88),(8,70),(13,58),(19,54),(20,35),(28,22)], []),
        ([(90,12),(100,17),(106,30),(108,45),(106,60),(107,80),(104,92),(95,97),(82,98),(70,94),(62,87),(61,60),(64,48),(68,43),(69,27),(78,16)], [])],
        piernas=[((29,99),(46,99),132,(160,118,80),7),((78,94),(95,94),124,(108,72,88),7)]),
    'lila': dict(voltea=(1,), lamina='gente-izquierda', caja=(1080, 1085, 1220, 1196), cuerpos=[
        ([(27,9),(42,11),(53,18),(58,30),(58,52),(65,68),(63,76),(56,74),(55,81),(40,83),(22,83),(12,80),(9,75),(1,72),(0,55),(4,40),(14,34),(14,22),(23,19),(22,13)], [[(60,58),(62,72)]]),
        ([(98,8),(108,13),(115,25),(117,35),(124,36),(127,52),(129,66),(122,74),(116,73),(110,81),(95,84),(83,81),(77,73),(76,56),(72,62),(66,67),(63,62),(70,52),(77,43),(77,28),(82,15)], [[(74,50),(68,62)]])],
        piernas=[((27,79),(44,79),106,(140,92,118),6),((87,78),(104,78),102,(150,160,130),6)]),
    'rojos': dict(margen=1, lamina='gente-torre', caja=(900, 1088, 1030, 1175), cuerpos=[
        ([(36,14),(48,17),(56,28),(57,45),(62,52),(70,58),(66,64),(58,61),(54,56),(48,62),(35,64),(24,61),(18,57),(15,65),(10,63),(10,50),(7,42),(11,33),(18,30),(22,18)], [[(13,40),(14,60)],[(58,50),(65,60)]]),
        ([(87,14),(99,16),(107,26),(113,33),(117,45),(117,59),(111,64),(105,62),(98,63),(85,64),(72,60),(66,52),(60,50),(57,45),(62,38),(66,30),(72,19)], [[(112,40),(113,58)]])],
        piernas=[((30,59),(42,59),81,(52,28,140),5),((81,59),(93,59),79,(52,28,140),5)]),
    'sol': dict(margen=2, lamina='gente-izquierda', caja=(1290, 1110, 1360, 1186), cuerpos=[
        ([(33,13),(42,15),(50,22),(54,29),(58,32),(53,40),(55,47),(50,52),(38,54),(25,53),(15,50),(13,38),(11,32),(13,24),(22,15)], [])],
        piernas=[((27,49),(40,49),69,(190,205,220),5)]),
    'linfocito': dict(voltea='todo', lamina='gente-torre', caja=(1375, 1105, 1450, 1190), cuerpos=[
        ([(32,9),(45,13),(54,25),(60,35),(62,46),(56,57),(47,60),(35,62),(22,60),(13,55),(9,45),(12,28),(20,14)], [])],
        piernas=[((24,57),(39,57),78,(200,222,228),5)]),
}
# en píxeles de la lámina: (archivo, caja, contornos)
DELANTE = [
    ('farol', (258, 405, 690, 730), [
        [(540,407),(550,418),(559,434),(552,465),(547,480),(546,690),(555,722),(540,727),(523,723),(531,690),(533,480),(525,462),(520,434),(530,418)],
        [(645,530),(665,530),(665,600),(668,628),(678,644),(655,648),(636,644),(645,628),(648,600)],
        [(264,520),(278,520),(277,622),(282,646),(261,646),(266,622)]]),
    ('jardinera', (1128, 632, 1560, 800), [
        [(1130,752),(1130,734),(1144,728),(1144,694),(1226,690),(1240,668),(1300,664),(1325,648),(1360,652),(1385,640),(1470,632),(1560,632),(1560,800),(1130,800)]]),
]


def lee(nombre):
    return cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/fondo-cachimbo', f'{nombre}.webp'))


def suave(m, s):
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)


def silueta(im, contorno, trazos=(), dentro=4, fuera=4):
    """Máscara (0 a 1) a tamaño Z: el borde cae en la línea oscura que está cerca de `contorno`."""
    h, w = im.shape[:2]
    g = cv2.resize(im, (w * Z, h * Z), interpolation=cv2.INTER_CUBIC)
    poli = np.zeros((h * Z, w * Z), np.uint8)
    cv2.fillPoly(poli, [np.int32(np.array(contorno) * Z)], 1)
    k = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r * Z + 1,) * 2)
    marca = np.zeros(poli.shape, np.int32)
    marca[cv2.dilate(poli, k(fuera), borderValue=0) == 0] = 1
    si = cv2.erode(poli, k(dentro), borderValue=0)
    for t in trazos:
        cv2.polylines(si, [np.int32(np.array(t) * Z)], False, 1, 2 * Z)
    marca[si > 0] = 2
    oscuro = 255 - suave(g.max(2), 1.2)
    m = (watershed(oscuro, marca) == 2).astype(np.uint8)
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))  # la otra mitad de la línea
    return np.clip((suave(m, 2.2) - 0.5) * 2.4 + 0.5, 0, 1), g


def baja(im, alfa, escala=1 / Z):
    """De tamaño Z al final, sin que el color de fuera manche el borde."""
    f = np.dstack([im.astype(np.float32) * alfa[..., None], alfa * 255])
    f = cv2.resize(f, None, fx=escala, fy=escala, interpolation=cv2.INTER_AREA)
    f[..., :3] /= np.maximum(f[..., 3:] / 255, 1e-3)
    return f.clip(0, 255).astype(np.uint8)


def guarda(nombre, im, calidad=86):
    f = os.path.join(SAL, f'{nombre}.webp')
    cv2.imwrite(f, im, [cv2.IMWRITE_WEBP_QUALITY, calidad])
    return round(os.path.getsize(f) / 1024, 1)


def pierna(capa, cadera, tobillo, giro, color, ancho, rodilla, zapato=None):
    """Un fideo con pie, como las del dibujo: cadera, rodilla que dobla hacia delante, tobillo y pie."""
    (x0, y0), (x1, y1) = cadera, tobillo
    medio = ((x0 + x1) / 2 + rodilla, (y0 + y1) / 2)
    t = np.linspace(0, 1, 24)[:, None]
    c = (1 - t) ** 2 * np.array(cadera) + 2 * t * (1 - t) * np.array(medio) + t ** 2 * np.array(tobillo)
    a = np.radians(giro)
    punta = (x1 + ancho * 1.35 * np.cos(a), y1 + ancho * 1.35 * np.sin(a))
    pt = lambda p: tuple(int(round(v * Z * 16)) for v in p)
    linea = np.int32(np.round(c * Z * 16))
    for tinta, g in ((TINTA, 0), (color, -3.4)):
        cv2.polylines(capa, [linea], False, (*tinta, 255), int((ancho + g) * Z), cv2.LINE_AA, 4)
        cv2.line(capa, pt((x1, y1)), pt(punta), (*(zapato or color if g else tinta), 255), int((ancho * 1.12 + g) * Z), cv2.LINE_AA, 4)


def zancada(f, paso, alto):
    """Dónde va el pie en el momento `f` (0 a 1) del ciclo: cuánto adelante, cuánto levantado y cuánto inclinado."""
    if f < 0.5:  # apoyado: retrocede con el suelo
        return paso * (1 - 4 * f), 0, max(0, f - 0.4) * 250
    u = (f - 0.5) * 2  # en el aire: vuelve adelante
    return paso * -np.cos(np.pi * u), np.sin(np.pi * u) * alto, 25 * (1 - u) ** 2 - 22 * u ** 2 * (1 if u < 0.95 else 0.4)


def pasos(g, w, tope, alto):
    """Tira de CUADROS cuadros con las piernas de todo el grupo y su sombra."""
    tira = []
    for k in range(CUADROS):
        capa = np.zeros((alto * Z, w * Z, 4), np.uint8)
        for n, (a, b, suelo, color, ancho, *zapato) in enumerate(g['piernas']):
            largo = suelo - a[1]
            for lado, cad in enumerate((b, a)):  # primero la de atrás
                f = (k / CUADROS + lado * 0.5 + n * 0.12) % 1
                oscuro = tuple(int(c * (0.8 if lado == 0 else 1)) for c in color)
                if g.get('sentados'):
                    ang = np.radians(10 * np.sin(2 * np.pi * f) + 6)
                    tob = (cad[0] + largo * 0.82 * np.sin(ang) + 3, cad[1] - tope + largo * 0.82 * np.cos(ang))
                    pierna(capa, (cad[0], cad[1] - tope), tob, 28 - np.degrees(ang), oscuro, ancho, 7)
                    continue
                x, alza, giro = zancada(f, largo * 0.42, largo * 0.26)
                mitad = (a[0] + b[0]) / 2  # los pies se cruzan bajo el cuerpo
                tob = (cad[0] * 0.6 + mitad * 0.4 + x, suelo - ancho * 0.55 - alza - tope)
                pierna(capa, (cad[0], cad[1] - tope), tob, giro, oscuro, ancho, largo * 0.16, *zapato)
        img = capa[..., :3].astype(np.float32)
        alfa = capa[..., 3].astype(np.float32) / 255
        sombra = np.zeros(alfa.shape, np.float32)
        if not g.get('sentados'):
            for a, b, suelo, *_ in g['piernas']:
                cv2.ellipse(sombra, (int((a[0] + b[0]) / 2 * Z), int((suelo - tope) * Z)),
                            (int((b[0] - a[0]) * 1.15 * Z), int(4.5 * Z)), 0, 0, 360, 0.34, -1)
            sombra = suave(sombra, 2 * Z)
        total = alfa + sombra * (1 - alfa)
        img = (img * alfa[..., None] + np.array((30, 22, 40)) * (sombra * (1 - alfa))[..., None]) / np.maximum(total, 1e-3)[..., None]
        tira.append(baja(img, total))
    return np.hstack(tira)


def personajes():
    for nombre, g in GRUPOS.items():
        x0, y0, x1, y1 = g['caja']
        im = lee(g['lamina'])[y0:y1, x0:x1]
        w, h = x1 - x0, y1 - y0
        voltea, piernas = g.get('voltea', ()), list(g['piernas'])
        color, alfa = np.zeros((h * Z, w * Z, 3), np.float32), np.zeros((h * Z, w * Z), np.float32)
        for n, (contorno, trazos) in enumerate(g['cuerpos']):
            a, grande = silueta(im, contorno, trazos, fuera=g.get('margen', 4))
            if voltea == 'todo' or n in voltea:
                xs = [x for x, _ in contorno]
                suma = w if voltea == 'todo' else min(xs) + max(xs)  # x pasa a ser suma - x
                m = np.float32([[-1, 0, suma * Z - 1], [0, 1, 0]])
                a, grande = (cv2.warpAffine(v, m, (w * Z, h * Z), flags=cv2.INTER_NEAREST) for v in (a, grande))
                i, d, *resto = piernas[n]
                piernas[n] = ((suma - d[0], d[1]), (suma - i[0], i[1]), *resto)
            color = np.where(a[..., None] > 0, grande * a[..., None] + color * (1 - a[..., None]), color)
            alfa = a + alfa * (1 - a)
        g = {**g, 'piernas': piernas}
        grande = color / np.maximum(alfa, 1e-3)[..., None]
        tope = min(min(a[1], b[1]) for a, b, *_ in g['piernas']) - 6
        cuerpo = baja(grande, alfa)
        kb = guarda(nombre, cuerpo), guarda(f'{nombre}-pasos', pasos(g, w, tope, h - tope))
        avance = np.mean([s - a[1] for a, _, s, *_ in g['piernas']]) * 1.68  # 4 × 0,42: lo que recorre en un ciclo
        print(f"{nombre}: [{w}, {h}, {tope}, {avance:.0f}]", kb, 'KB')


def cielo(im):
    """Lo que se ve del cielo, también entre las ramas."""
    f = im.astype(np.float32)
    borde = np.max([abs(cv2.Sobel(f[..., i], cv2.CV_32F, 1, 0)) + abs(cv2.Sobel(f[..., i], cv2.CV_32F, 0, 1)) for i in range(3)], 0)
    luz = cv2.cvtColor(im, cv2.COLOR_BGR2LAB)[..., 0]
    b, g, r = f[..., 0], f[..., 1], f[..., 2]
    posible = (luz > 118) & (r > 140) & (borde < 150)
    posible[620:] = False
    _, zonas = cv2.connectedComponents(posible.astype(np.uint8), connectivity=4)
    m = np.isin(zonas, [zonas[y, x] for x, y in ((650, 30), (1100, 30), (1300, 150), (1060, 370))])
    # los huecos del follaje: morado o durazno, nunca verde ni dorado
    hueco = posible & ((b > g + 4) | ((r > 205) & (b > 95)))
    hueco[:, 335:1625] = False
    hueco[430:] = False
    n, zonas, datos, _ = cv2.connectedComponentsWithStats(hueco.astype(np.uint8), connectivity=4)
    m |= np.isin(zonas, [i for i in range(1, n) if datos[i, 4] > 45])
    # las pintitas que quedaron sin marcar en medio de una nube
    n, zonas, datos, _ = cv2.connectedComponentsWithStats((~m).astype(np.uint8), connectivity=4)
    m |= np.isin(zonas, [i for i in range(1, n) if datos[i, 4] < 120])
    return m.astype(np.uint8)


def rellena(im, falta):
    """Difumina lo conocido hacia lo que falta (de grueso a fino)."""
    pisos, a, p = [], im.astype(np.float32), 1 - falta.astype(np.float32)
    a *= p[..., None]
    while min(a.shape[:2]) > 4:
        pisos.append((a, p))
        a, p = cv2.pyrDown(a), cv2.pyrDown(p)
    r = a / np.maximum(p, 1e-4)[..., None]
    for a, p in reversed(pisos):
        r = cv2.pyrUp(r, dstsize=(a.shape[1], a.shape[0]))
        r = np.where(p[..., None] > 1e-3, a / np.maximum(p, 1e-3)[..., None] * p[..., None] + r * (1 - p[..., None]), r)
    return r


def escenario():
    im = lee('campus')
    m = cielo(im)
    ancha = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    alfa = 1 - np.clip(suave(ancha, 0.8), 0, 1)
    print('escena', guarda('escena', np.dstack([im, (alfa * 255).astype(np.uint8)]), 84), 'KB')
    alto = 470
    adentro = cv2.erode(m, np.ones((7, 7), np.uint8))[:alto]
    lados = 200  # de más a cada lado, para que se corra
    c = cv2.copyMakeBorder(im[:alto], 0, 0, lados, lados, cv2.BORDER_REPLICATE)
    falta = cv2.copyMakeBorder(1 - adentro, 0, 0, lados, lados, cv2.BORDER_CONSTANT, value=1)
    c = rellena(c, falta)
    c = cv2.resize(c, None, fx=0.6, fy=0.6, interpolation=cv2.INTER_AREA).clip(0, 255).astype(np.uint8)
    print('cielo', guarda('cielo', c, 84), 'KB')
    for nombre, (x0, y0, x1, y1), contornos in DELANTE:
        trozo = im[y0:y1, x0:x1]
        a = 0
        for c in contornos:
            a = np.maximum(a, silueta(trozo, np.array(c) - (x0, y0), dentro=3, fuera=3)[0])
        a = cv2.resize(a.astype(np.float32), (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)
        print(nombre, (x0, y0, x1 - x0, y1 - y0), guarda(nombre, np.dstack([trozo, (a * 255).astype(np.uint8)]), 84), 'KB')


def aves():
    im = lee('gente-centro')
    for n, (x0, y0, x1, y1) in enumerate([(400, 344, 453, 404), (458, 388, 506, 438), (606, 350, 702, 392)]):
        t = im[y0:y1, x0:x1]
        g = cv2.resize(t, None, fx=Z, fy=Z, interpolation=cv2.INTER_CUBIC).astype(np.float32)
        # el cielo es rojizo; el ave, gris y con línea negra
        gris = ((g[..., 2] - g[..., 0] < 62) | (g.max(2) < 120)).astype(np.uint8)
        nn, z, d, _ = cv2.connectedComponentsWithStats(gris)
        m = (z == 1 + int(np.argmax(d[1:, 4]))).astype(np.uint8)
        print(f'ave-{n + 1}', t.shape[1::-1], guarda(f'../ave-{n + 1}', baja(g, np.clip((suave(m, 2) - 0.5) * 2 + 0.5, 0, 1))), 'KB')


if __name__ == '__main__':
    os.makedirs(SAL, exist_ok=True)
    for parte in sys.argv[1:] or ['personajes', 'escenario', 'aves']:
        globals()[parte]()
