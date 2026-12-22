# Recorta el termómetro de racha en piezas: el termómetro con el tubo vacío, el líquido lleno, la llama y las chispas.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/termometro.py
# Imprime las cajas [x, y, ancho, alto] (unidades de Hemi) para TERMO en js/mascota.js.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
REF = os.path.join(RAIZ, 'docs/hemi/referencias/termometro-racha')
K = 0.15  # unidades de Hemi por píxel, como en hemi.webp
EJE, EN_HEMI = (512, 700), (27, 122)  # el anillo de abajo, que Hemi agarra, en el dibujo y en Hemi
PX = 5  # píxeles por unidad
# Cajas en el dibujo: x0, y0, x1, y1. Los cuadros de la secuencia calzan al píxel con el termómetro
TERMOMETRO = (392, 260, 632, 975)
LIQUIDO = (466, 318, 558, 690)
LLAMA = (420, 48, 604, 292)
CHISPAS = (256, 48, 776, 448)
ARO = (512, 290, 76, 20)  # borde de arriba del anillo dorado (elipse): encima está la llama
VIDRIO = 413  # fila del tubo sin líquido ni rayitas; con ella se vacía el tubo desde NIVEL hasta el líquido
VACIO = (420, 685)
# Rayitas (centro en y) que tapaba el líquido, copiadas de las dos que se ven sobre el vidrio
RAYAS = {372: (454, 536, 618, 673), 400: (427, 481, 509, 563, 591, 645)}
ESTRELLA = (475, 292, 42, 52)  # destello blanco del anillo


def leer(n):
    return cv2.imread(os.path.join(REF, n + '.webp'))


def guardar(nombre, im, alfa, caja):
    x0, y0, x1, y1 = caja
    a = alfa[y0:y1, x0:x1].astype(np.float32)[..., None] / 255
    w, h = (x1 - x0) * K, (y1 - y0) * K
    # Con el color multiplicado por su alfa, para que el blanco del fondo no manche el borde
    p = cv2.resize(np.dstack([im[y0:y1, x0:x1] * a, a]), (round(w * PX), round(h * PX)), interpolation=cv2.INTER_AREA)
    out = np.dstack([p[..., :3] / np.maximum(p[..., 3:], 1e-3), p[..., 3] * 255]).clip(0, 255).astype(np.uint8)
    f = os.path.join(RAIZ, 'img/accesorios', f'termometro{nombre}.webp')
    cv2.imwrite(f, out, [cv2.IMWRITE_WEBP_QUALITY, 90])
    donde = [round(float(v), 2) for v in (EN_HEMI[0] + (x0 - EJE[0]) * K, EN_HEMI[1] + (y0 - EJE[1]) * K, w, h)]
    print(f'  termometro{nombre}.webp {donde} {os.path.getsize(f) / 1024:.1f} KB')


def figura(im):
    """Alfa de lo dibujado: todo menos el blanco que llega desde el borde de la hoja."""
    m = (im.min(2) > 225).astype(np.uint8)
    cv2.floodFill(m, None, (0, 0), 2)
    m = cv2.erode((m != 2).astype(np.uint8), np.ones((3, 3), np.uint8))
    _, grupo, datos, _ = cv2.connectedComponentsWithStats(m)
    m = (grupo == 1 + np.argmax(datos[1:, cv2.CC_STAT_AREA])).astype(np.uint8) * 255
    return cv2.GaussianBlur(m, (3, 3), 0)


def bajo_el_aro(sube=0):
    x, y, rx, ry = ARO
    m = np.zeros((1024, 1024), np.uint8)
    cv2.ellipse(m, (x, y - sube), (rx, ry), 0, 180, 360, 255, -1)
    m[y - sube:] = 255
    return m


if __name__ == '__main__':
    base, lleno = leer('termometro'), leer('secuencia-3')
    a = figura(base)

    # Tubo vacío: el vidrio de VIDRIO se repite hacia abajo y encima van las rayitas
    tubo = base.copy()
    x0, _, x1, _ = LIQUIDO
    tubo[VACIO[0]:VACIO[1], x0:x1] = base[VIDRIO, x0:x1]
    for y, copias in RAYAS.items():
        for c in copias:
            tubo[c - 8:c + 9, 519:562] = base[y - 8:y + 9, 519:562]
    guardar('', tubo, np.minimum(a, bajo_el_aro()), TERMOMETRO)

    guardar('-liquido', lleno, np.full((1024, 1024), 255, np.uint8), LIQUIDO)
    # La llama sigue un poco por detrás del anillo, para que no se abra al moverse
    guardar('-llama', base, np.where(bajo_el_aro(-4) > 0, 0, a), LLAMA)

    # Chispas: lo bien coloreado de la secuencia 3 que no es ni la llama ni el termómetro, y el destello blanco
    m = ((lleno[..., 0] < 165) & (lleno[..., 2] > 180)).astype(np.uint8)
    n, grupo, datos, _ = cv2.connectedComponentsWithStats(m)
    alfa = np.zeros((1024, 1024), np.uint8)
    for i in range(1, n):
        x, y, w, h, area = datos[i]
        if area > 12 and w < 130 and h < 130 and y + h < CHISPAS[3] and (x + w < 412 or x > 606 or (y + h < 110 and w > 8)):
            alfa[grupo == i] = 255
    x, y, rx, ry = ESTRELLA
    zona = np.zeros_like(alfa)
    cv2.ellipse(zona, (x, y), (rx, ry), 0, 0, 360, 255, -1)
    blanco = np.where(zona > 0, (lleno.min(2).astype(np.float32) - 200) * 5, 0).clip(0, 255).astype(np.uint8)
    color = lleno.copy()
    color[blanco > 0] = 255
    guardar('-chispas', color, np.maximum(alfa, blanco), CHISPAS)
