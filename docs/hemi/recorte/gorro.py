# Recorta el gorro de «¡Aprobé!»: gorro sin borla, borla, dos capas de brillos y el confeti. Herramienta de
# desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/gorro.py
# Imprime GORRO_IMG y BORLA_IMG = [x, y, ancho, alto] y el eje de la borla (unidades de Hemi) para js/mascota.js.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/gorro-aprobe')
K = 88 / 819  # unidades de Hemi por píxel: el gorro mide 88 de ancho (más grande se corta arriba)
PUNTA = (512, 787)  # punta de la visera en el dibujo…
EN_HEMI = (118, 62)  # …y en Hemi
PX = 5  # píxeles por unidad
GORRO = (96, 231, 928, 793)  # x0, y0, x1, y1 en el dibujo
BORLA = (780, 455, 880, 785)
EJE = (817, 474)  # de ahí cuelga la borla; más arriba el cordón es igual en todos los cuadros
# Brillos por capa: cuadro y elipses (x, y, radio x, radio y) de la estrella y los destellos
BRILLOS = {
    1: ('secuencia-3', [(512, 362, 150, 112), (681, 558, 32, 32), (649, 583, 22, 22), (721, 649, 24, 24), (557, 714, 32, 32)]),
    2: ('secuencia-4', [(554, 342, 26, 26), (853, 392, 32, 32)]),
}
CONFETI = (240, 66)  # lienzo del confeti, en unidades: el alto de la cabeza, de lado a lado
K_CONFETI = 0.19
# Pieza (centro en la secuencia 3) → sitio en Hemi: fuera del gorro, las burbujas y la cara
PIEZAS = {
    (285, 232): (52, 16), (227, 281): (60, 40), (363, 197): (66, 5), (311, 166): (36, 6), (174, 313): (20, 20),
    (208, 220): (30, 28), (433, 187): (12, 38), (396, 239): (50, 32), (518, 180): (8, 10), (572, 149): (44, 52),
    (727, 214): (176, 9), (784, 271): (200, 7), (832, 307): (156, 4), (799, 210): (214, 13), (602, 221): (228, 6),
}


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def guardar(rel, im):
    out = os.path.join(RAIZ, rel)
    cv2.imwrite(out, im, [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'  {rel} {im.shape[1]}x{im.shape[0]} {os.path.getsize(out) / 1024:.1f} KB')


def figura(im):
    """Alfa de lo dibujado: todo menos el blanco que llega desde el borde de la hoja."""
    m = (im.min(2) > 225).astype(np.uint8)
    cv2.floodFill(m, None, (0, 0), 2)
    m = cv2.erode((m != 2).astype(np.uint8), np.ones((3, 3), np.uint8)) * 255
    return cv2.GaussianBlur(m, (3, 3), 0)


def mayor(alfa):
    _, grupo, datos, _ = cv2.connectedComponentsWithStats((alfa > 0).astype(np.uint8))
    return np.where(grupo == 1 + np.argmax(datos[1:, cv2.CC_STAT_AREA]), alfa, 0).astype(np.uint8)


def achicar(im, alfa, tam):
    # Con el color multiplicado por su alfa, para que el blanco del fondo no manche el borde
    a = alfa.astype(float) / 255
    p = cv2.resize(np.dstack([im * a[..., None], a]), tam, interpolation=cv2.INTER_AREA)
    return np.dstack([p[..., :3] / np.maximum(p[..., 3:], 1e-3), p[..., 3] * 255]).clip(0, 255).astype(np.uint8)


def pieza(rel, im, alfa, caja):
    x0, y0, x1, y1 = caja
    w, h = (x1 - x0) * K, (y1 - y0) * K
    guardar(rel, achicar(im[y0:y1, x0:x1], alfa[y0:y1, x0:x1], (round(w * PX), round(h * PX))))
    return [round(float(v), 2) for v in (*hemi(x0, y0), w, h)]


def hemi(x, y):
    return EN_HEMI[0] + (x - PUNTA[0]) * K, EN_HEMI[1] + (y - PUNTA[1]) * K


if __name__ == '__main__':
    base = leer('gorro')
    a = mayor(figura(base))
    # La borla cuelga fuera del gorro: se separa donde el cordón ya pasó el filo de la tapa
    x0, y0, x1, y1 = BORLA
    cuelga = np.zeros_like(a)
    cuelga[EJE[1]:y1, x0:x1] = 255
    laurel = np.zeros_like(a)
    cv2.fillPoly(laurel, [np.array([(700, 455), (788, 455), (788, 590), (800, 640), (780, 800), (700, 800)])], 255)
    cuelga[laurel > 0] = 0
    sin, borla = a.copy(), a.copy()
    sin[cuelga > 0] = 0
    cuelga[EJE[1] - 8:EJE[1], x0:x1] = 255  # se monta un poco sobre el cordón, para que no se abra al moverse
    borla[cuelga == 0] = 0
    sin, borla = mayor(sin), mayor(borla)
    print('GORRO_IMG =', pieza('img/accesorios/gorro-aprobe.webp', base, sin, GORRO))
    print('BORLA_IMG =', pieza('img/accesorios/gorro-aprobe-borla.webp', base, borla, BORLA))
    print('eje de la borla:', [round(v, 2) for v in hemi(*EJE)])
    # Brillos: la zona de cada uno, con borde difuminado (los cuadros calzan al píxel con el gorro)
    for n, (cuadro, zonas) in BRILLOS.items():
        m = np.zeros_like(a)
        for x, y, rx, ry in zonas:
            cv2.ellipse(m, (x, y), (rx, ry), 0, 0, 360, 255, -1)
        m = np.minimum(cv2.GaussianBlur(m, (0, 0), 5), sin)
        pieza(f'img/accesorios/gorro-aprobe-brillo-{n}.webp', leer(cuadro), m, GORRO)
    # Confeti: las piezas de la secuencia 3, reacomodadas a los lados del gorro
    im = leer('secuencia-3')
    alfa = figura(im)
    _, grupo, datos, centros = cv2.connectedComponentsWithStats((alfa > 0).astype(np.uint8))
    lienzo = np.zeros((CONFETI[1] * PX, CONFETI[0] * PX, 4), np.uint8)
    for (cx, cy), (hx, hy) in PIEZAS.items():
        i = 1 + int(np.argmin([np.hypot(x - cx, y - cy) for x, y in centros[1:]]))
        x, y, w, h = datos[i][:4]
        assert w < 130, (cx, cy)
        m = np.where(grupo == i, alfa, 0)[y:y + h, x:x + w]
        t = achicar(im[y:y + h, x:x + w], m, (max(1, round(w * K_CONFETI * PX)), max(1, round(h * K_CONFETI * PX))))
        px, py = round(hx * PX - t.shape[1] / 2), round(hy * PX - t.shape[0] / 2)
        px, py = max(px, 0), max(py, 0)
        lienzo[py:py + t.shape[0], px:px + t.shape[1]] = t
    guardar('img/accesorios/gorro-aprobe-confeti.webp', lienzo)
