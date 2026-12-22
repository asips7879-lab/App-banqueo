# Recorta la bota de jebe (la derecha: la otra es su espejo) en dos piezas: entera y su frente, que va delante de la pierna.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/botas.py
# Imprime BOTA_IMG = [x, y, ancho, alto] para js/mascota.js, en coordenadas del zapato (enPies).
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/botas-jebe/botas.webp')
K, PX = 0.079, 5  # unidades del zapato por píxel del dibujo; píxeles por unidad
CAJA = (510, 260, 920, 830)  # x0, y0, x1, y1: solo la bota derecha
GIRO = 3  # grados que está inclinada en el dibujo
TOBILLO = (678, 690)  # con la suela plana y la pierna al centro de la caña
BOCA = (682, 318, 104, 24)  # borde de adelante de la boca (elipse): de ahí para abajo es el frente
TINTA, BORDE = (16, 14, 14), 13  # contorno reforzado (BGR y píxeles): el del dibujo queda fino al lado del de Hemi


def guardar(nombre, im, alfa):
    x0, y0, x1, y1 = CAJA
    a = alfa[y0:y1, x0:x1].astype(np.float32)[..., None] / 255
    w, h = (x1 - x0) * K, (y1 - y0) * K
    # Con el color multiplicado por su alfa, para que el blanco del fondo no manche el borde
    p = cv2.resize(np.dstack([im[y0:y1, x0:x1] * a, a]), (round(w * PX), round(h * PX)), interpolation=cv2.INTER_AREA)
    out = np.dstack([p[..., :3] / np.maximum(p[..., 3:], 1e-3), p[..., 3] * 255]).clip(0, 255).astype(np.uint8)
    f = os.path.join(RAIZ, 'img/accesorios', nombre + '.webp')
    cv2.imwrite(f, out, [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(f'  {nombre}.webp {os.path.getsize(f) / 1024:.1f} KB')
    return [round(float(v), 2) for v in ((x0 - TOBILLO[0]) * K, (y0 - TOBILLO[1]) * K, w, h)]


if __name__ == '__main__':
    im = cv2.imread(REF)
    im[:, : CAJA[0]] = 255
    gira = cv2.getRotationMatrix2D(TOBILLO, GIRO, 1)
    im = cv2.warpAffine(im, gira, im.shape[1::-1], flags=cv2.INTER_CUBIC, borderValue=(255,) * 3)
    # La bota: todo menos el blanco de afuera y el del hueco de la tira
    blanco = (im.min(2) > 235).astype(np.uint8)
    _, grupo, datos, _ = cv2.connectedComponentsWithStats(blanco, connectivity=4)
    hueco = [i for i in range(1, len(datos)) if datos[i, 0] < TOBILLO[0] - 90 and datos[i, 4] > 60]
    m = cv2.erode(1 - np.isin(grupo, [grupo[0, 0], *hueco]).astype(np.uint8), np.ones((7, 7), np.uint8))
    ancho = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * BORDE + 1,) * 2))
    dentro = cv2.GaussianBlur(m.astype(np.float32), (3, 3), 0)[..., None]
    im = im * dentro + np.array(TINTA) * (1 - dentro)
    alfa = cv2.GaussianBlur(ancho * 255, (3, 3), 0)
    caja = guardar('bota-jebe', im, alfa)
    x, y, rx, ry = BOCA
    frente = np.zeros_like(alfa)
    frente[y:] = 255
    cv2.ellipse(frente, (x, y), (rx, ry), 0, 0, 180, 0, -1)
    guardar('bota-jebe-frente', im, cv2.min(alfa, cv2.GaussianBlur(frente, (3, 3), 0)))
    print(f'BOTA_IMG = {caja}')
