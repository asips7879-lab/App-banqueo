# Recorta las gafas anti-Krebs: montura, vidrios (empañados y al limpiarse) y lo que sale volando en la secuencia.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/gafas.py
# Imprime KREBS_IMG = { nombre: [x, y, ancho, alto] } para js/mascota.js, en unidades de Hemi y en su sitio.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/gafas-anti-krebs')
ESCALA = 0.126  # unidades de Hemi por píxel del dibujo
SITIO = (118, 91.5)  # dónde queda, en Hemi, el punto medio entre los dos vidrios
CENTRO = (512, 518)  # ese punto en el dibujo
CENTRO_CUADRO, ESCALA_CUADRO = (512, 525), ESCALA * 375 / 370  # y en la secuencia, donde son un poco más chicas
SEPARACION = 187  # del punto medio al centro de cada vidrio
TINTA, BORDE = (14, 14, 14), 3  # contorno reforzado (BGR y píxeles): el del dibujo queda fino al lado del de Hemi


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def suave(m):
    return cv2.GaussianBlur(m.astype(np.uint8) * 255, (3, 3), 0)


def guardar(nombre, color, alfa, centro=CENTRO, escala=ESCALA):
    x, y, w, h = cv2.boundingRect((alfa > 8).astype(np.uint8))
    f = os.path.join(RAIZ, 'img/accesorios', f'krebs-{nombre}.webp')
    cv2.imwrite(f, np.dstack([color, alfa]).astype(np.uint8)[y : y + h, x : x + w], [cv2.IMWRITE_WEBP_QUALITY, 90])
    caja = (SITIO[0] + (x - centro[0]) * escala, SITIO[1] + (y - centro[1]) * escala, w * escala, h * escala)
    print(f'  {nombre}: {[round(float(v), 2) for v in caja]},  // {w}x{h}, {os.path.getsize(f) / 1024:.1f} KB')


def partes(im, centro):
    """Silueta de las gafas y sus dos vidrios (lo claro encerrado por la montura, sin huecos)."""
    fuera = np.zeros((im.shape[0] + 2, im.shape[1] + 2), np.uint8)
    oscuro = (im.min(2) < 90).astype(np.uint8)  # contorno, azul y dorado
    cv2.floodFill(oscuro.copy(), fuera, (0, 0), 1, flags=4 | cv2.FLOODFILL_MASK_ONLY | (1 << 8))
    silueta = 1 - fuera[1:-1, 1:-1]
    _, grupo = cv2.connectedComponents(1 - oscuro, connectivity=4)
    vidrios = np.zeros_like(oscuro)
    for lado in (-1, 1):
        uno = (grupo == grupo[centro[1] + 60, centro[0] + lado * SEPARACION]).astype(np.uint8)
        borde = max(cv2.findContours(uno, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
        # El casco convexo cubre también el pedazo de puente que se ve a través del vidrio
        cv2.fillPoly(vidrios, [cv2.convexHull(borde)], 1)
    n, grupo, datos, _ = cv2.connectedComponentsWithStats(silueta)
    gafas = (grupo == 1 + datos[1:, cv2.CC_STAT_AREA].argmax()).astype(np.uint8)
    return gafas, vidrios


def sueltas(im, gafas, minimo):
    """Lo que rodea a las gafas (vapor, hexágonos, destellos y rayos), sin el resplandor pálido."""
    cerca = np.zeros_like(gafas)
    cv2.fillPoly(cerca, [cv2.convexHull(cv2.findNonZero(gafas))], 1)
    m = ((cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 1] > minimo) & (cerca == 0)).astype(np.uint8)
    llenas = np.zeros_like(m)
    for c in cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]:
        if 40 < cv2.contourArea(c) < 4000:
            cv2.fillPoly(llenas, [c], 1)
    return llenas


if __name__ == '__main__':
    im = leer('gafas')
    gafas, vidrios = partes(im, CENTRO)
    marco = cv2.erode(gafas, np.ones((3, 3), np.uint8)) & (1 - cv2.dilate(vidrios, np.ones((3, 3), np.uint8)))
    ancho = cv2.dilate(gafas, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * BORDE + 1,) * 2)) & (
        1 - cv2.erode(vidrios, np.ones((5, 5), np.uint8))
    )
    dentro = cv2.GaussianBlur(marco.astype(np.float32), (3, 3), 0)[..., None]
    guardar('montura', im * dentro + np.array(TINTA) * (1 - dentro), suave(ancho))
    guardar('vaho', leer('empanadas'), suave(cv2.dilate(partes(leer('empanadas'), CENTRO)[1], np.ones((5, 5)))))
    # Los tres cuadros tienen las gafas en el mismo sitio; en el primero el vidrio sale limpio
    g, v = partes(leer('secuencia-1'), CENTRO_CUADRO)
    guardar('brillo', leer('secuencia-2'), suave(cv2.dilate(v, np.ones((5, 5)))), CENTRO_CUADRO, ESCALA_CUADRO)
    for i, nombre, minimo in ((1, 'vapor', 12), (2, 'chispas', 40), (3, 'fiesta', 40)):
        cuadro = leer(f'secuencia-{i}')
        guardar(nombre, cuadro, suave(sueltas(cuadro, g, minimo)), CENTRO_CUADRO, ESCALA_CUADRO)
