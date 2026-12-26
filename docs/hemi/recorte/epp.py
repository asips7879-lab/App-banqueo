# Saca la capucha del traje EPP de primera línea: sin la capelina de abajo y con la abertura a la altura de la cara de Hemi.
# El mameluco y el visor se calcan en js/mascota.js (eppSVG): el del dibujo es más alto y angosto que el cuerpo de Hemi.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/epp.py
# Imprime EPP_IMG = [x, y, ancho, alto] para js/mascota.js.
import os
import cv2
import numpy as np

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
im = cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/traje-epp/capucha.webp'), cv2.IMREAD_UNCHANGED).astype(np.float32)
im[..., :3] *= im[..., 3:] / 255
# la capelina: todo lo que queda bajo el borde inferior de la capucha (elipse de la cinta celeste)
yy, xx = np.mgrid[0:1024, 0:1024]
dentro = np.sqrt(((xx - 512) / 341) ** 2 + ((yy - 440) / 364) ** 2)
corte = (yy > 440).astype(np.float32)
# su contorno nuevo, que engrosa de a pocos hasta empalmar con el del dibujo
tinta = np.clip((dentro - 1) * 350 + 10 * np.clip((yy - 520) / 60, 0, 1), 0, 1) * corte * (yy > 520)
im[..., :3] *= 1 - tinta[..., None]
im[..., 3] = np.maximum(im[..., 3], 255 * tinta)
im *= (np.clip((1 - dentro) * 350 + 0.5, 0, 1) * corte + 1 - corte)[..., None]
# de la imagen a Hemi: la cara queda más arriba, así que el mentón se achata
X0, X1, KX = 168, 857, 0.222
Y_IMG, Y_HEMI = [78, 275, 690, 808], [19.5, 57, 137, 155]
E = 3.2  # píxeles por unidad
ancho, alto = (X1 - X0) * KX, Y_HEMI[-1] - Y_HEMI[0]
w, h = round(ancho * E), round(alto * E)
G = 3  # se muestrea al triple y se achica
mx, my = np.meshgrid(np.linspace(X0, X1, w * G), np.interp(np.linspace(Y_HEMI[0], Y_HEMI[-1], h * G), Y_HEMI, Y_IMG))
p = cv2.remap(im, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR)
p = cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA)
p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
f = os.path.join(RAIZ, 'img/accesorios/epp-capucha.webp')
cv2.imwrite(f, p.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
print('EPP_IMG =', [round(116.2 + (X0 - 512) * KX, 2), Y_HEMI[0], round(ancho, 2), alto], os.path.getsize(f) // 1024, 'KB')
