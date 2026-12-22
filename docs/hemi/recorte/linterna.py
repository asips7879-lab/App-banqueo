# Recorta la linterna de pupilas en capas: linterna, haz de luz y destello del foco.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/linterna.py
# Imprime LINTERNA_IMG, HAZ_IMG y DESTELLO_IMG = [x, y, ancho, alto] para js/mascota.js, en unidades de Hemi: la
# linterna, desde el punto por donde la agarra; el haz y el destello, desde el foco.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/linterna-pupilas')
ESCALA = 0.095  # unidades de Hemi por píxel del dibujo
AGARRE, FOCO = (512, 600), (512, 258)
LINTERNA, HAZ, DESTELLO = (402, 232, 658, 956), (376, 76, 648, 276), (460, 223, 564, 327)  # x0, y0, x1, y1
HUECO = 800  # lo claro de adentro es parte de la linterna, menos el hueco del gancho (a la derecha y más grande que esto)
TINTA, BORDE = (58, 36, 14), 5  # contorno reforzado (BGR y píxeles): el del dibujo queda fino al lado del de Hemi


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def guardar(nombre, color, alfa, caja, origen):
    x0, y0, x1, y1 = caja
    out = np.dstack([color, alfa]).astype(np.uint8)[y0:y1, x0:x1]
    f = os.path.join(RAIZ, 'img/accesorios', nombre + '.webp')
    cv2.imwrite(f, out, [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'  {nombre}.webp {out.shape[1]}x{out.shape[0]} {os.path.getsize(f) / 1024:.1f} KB')
    return [round(float(v) * ESCALA, 2) for v in (x0 - origen[0], y0 - origen[1], x1 - x0, y1 - y0)]


def figura(im):
    """La linterna sin el haz: por color de 290 para abajo y, arriba, el aro del foco."""
    m = ((cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 1] > 60) | (im.max(2) < 120)).astype(np.uint8)
    m[:290] = 0
    cv2.ellipse(m, (512, 286), (96, 42), 0, 0, 360, 1, -1)
    cv2.rectangle(m, (416, 286), (608, 345), 1, -1)
    _, grupo, datos, _ = cv2.connectedComponentsWithStats(m)
    m = (grupo == 1 + np.argmax(datos[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    fuera = 1 - m
    cv2.floodFill(fuera, None, (0, 0), 2)
    n, grupo, datos, _ = cv2.connectedComponentsWithStats((fuera == 1).astype(np.uint8))
    for i in range(1, n):
        if datos[i, cv2.CC_STAT_LEFT] < 585 or datos[i, cv2.CC_STAT_AREA] < HUECO:
            m[grupo == i] = 1
    return cv2.erode(m, np.ones((3, 3), np.uint8))


def con_borde(im):
    m = figura(im)
    ancho = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * BORDE + 1,) * 2))
    dentro = cv2.GaussianBlur(m.astype(np.float32), (3, 3), 0)[..., None]
    return im * dentro + np.array(TINTA) * (1 - dentro), cv2.GaussianBlur(ancho * 255, (3, 3), 0)


if __name__ == '__main__':
    base = leer('linterna')
    linterna = guardar('linterna', *con_borde(base), LINTERNA, AGARRE)
    # El haz es amarillo que se aclara hasta el blanco del fondo: cuanto menos azul, más luz
    zona = np.zeros(base.shape[:2], np.float32)
    cv2.fillPoly(zona, [np.array([(380, 80), (645, 80), (590, 272), (560, 258), (512, 250), (464, 258), (434, 272)])], 1)
    luz = ((255 - base[..., 0].astype(np.float32)) / 120).clip(0, 1) * cv2.GaussianBlur(zona, (0, 0), 3)
    haz = guardar('linterna-haz', np.full(base.shape, (130, 232, 255)), luz * 255, HAZ, FOCO)
    # El destello del foco, lo más blanco del cuadro más brillante
    estrella = np.zeros(base.shape[:2], np.float32)
    cv2.fillPoly(estrella, [np.array([(512, 223), (532, 258), (564, 275), (532, 292), (512, 327), (492, 292), (460, 275), (492, 258)])], 1)
    blanco = ((leer('secuencia-3')[..., 0].astype(np.float32) - 205) / 40).clip(0, 1) * cv2.GaussianBlur(estrella, (0, 0), 2)
    destello = guardar('linterna-destello', np.full(base.shape, 255), blanco * 255, DESTELLO, FOCO)
    print(f'LINTERNA_IMG = {linterna}; HAZ_IMG = {haz}; DESTELLO_IMG = {destello}')
