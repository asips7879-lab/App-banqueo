# Pasa el video del logro «Banco de sangre» (1920 x 1080, de Jorge) a vertical, con una "cámara" que sigue a Hemi.
# Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md). Necesita ffmpeg.
# Uso, desde la raíz del repo:
#   python -I docs/hemi/recorte/video.py <entrada.mp4> video/banco-sangre.mp4 9:16 img/logros/banco-sangre.webp
# El encuadre de Hemi es siempre el del 4:5; en formatos más altos lo que sobra va arriba, con confeti. El último
# argumento (opcional) guarda el último cuadro como foto fija.
import sys, subprocess
import cv2, numpy as np

ENT, SAL, ASP = sys.argv[1], sys.argv[2], sys.argv[3]
FOTO = sys.argv[4] if len(sys.argv) > 4 else None
aw, ah = map(int, ASP.split(':'))
BW, BH = 4, 5  # encuadre base
OUT_W = 720
OUT_H = round(OUT_W * ah / aw / 2) * 2
BASE_H = round(OUT_W * BH / BW)  # alto de la parte "4:5" (abajo)
MARGEN = 30  # px del video original alrededor de lo que se ve
GX0, GX1, GY0, GY1 = 1240, 1760, 30, 480  # zona del globo «¡BYE BYE!» en el original

cap = cv2.VideoCapture(ENT)
fps = cap.get(cv2.CAP_PROP_FPS)
fr = []
while True:
    ok, f = cap.read()
    if not ok:
        break
    fr.append(f)
H, W = fr[0].shape[:2]


def es_fondo(img):
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    return (hsv[..., 1] < 30) & (hsv[..., 2] > 215)


def globo(f):
    """Máscara (0-1) del globo con su emoji en la zona GX/GY, o None si aún no aparece."""
    r = f[GY0:GY1, GX0:GX1]
    blanco = (r.min(2) > 242).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(blanco)
    partes = [k for k in range(1, n) if st[k][4] > 150 and st[k][0] > 40]
    if not partes or max(st[k][4] for k in partes) < 1500:
        return None
    g = np.isin(lab, partes).astype(np.uint8)
    hsv = cv2.cvtColor(r, cv2.COLOR_BGR2HSV)
    am = ((hsv[..., 0] > 10) & (hsv[..., 0] < 35) & (hsv[..., 1] > 120)).astype(np.uint8)
    n2, lab2, st2, _ = cv2.connectedComponentsWithStats(am)
    g |= np.isin(lab2, [k for k in range(1, n2) if st2[k][4] > 1500 and st2[k][0] > 300]).astype(np.uint8)
    g = cv2.morphologyEx(g, cv2.MORPH_CLOSE, np.ones((31, 31), np.uint8))
    cs, _ = cv2.findContours(g, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = np.zeros_like(g)
    cv2.drawContours(m, [max(cs, key=cv2.contourArea)], -1, 1, -1)
    m = cv2.dilate(m, np.ones((19, 19), np.uint8))
    return cv2.GaussianBlur(m.astype(float), (0, 0), 2)


def sin_globo(f, m):
    """Borra el globo: lo rellena con el fondo liso de alrededor (respeta el degradado del fondo)."""
    if m is None:
        return f
    f = f.copy()
    # un poco más de margen que al pegarlo (que no quede la sombra del borde), sin tocar las burbujas celestes de Hemi
    hz = cv2.cvtColor(f[GY0:GY1, GX0:GX1], cv2.COLOR_BGR2HSV)
    celeste = (hz[..., 0] > 85) & (hz[..., 0] < 115) & (hz[..., 1] > 35)
    base = m > 0.05
    m = (base | (cv2.dilate(base.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool) & ~celeste)).astype(float)
    m = cv2.GaussianBlur(m, (0, 0), 2)
    z = f[GY0:GY1, GX0:GX1].astype(float)
    fuera = ((m < 0.01) & es_fondo(f[GY0:GY1, GX0:GX1])).astype(float)
    peso = cv2.GaussianBlur(fuera, (0, 0), 90)[..., None]  # llega hasta el centro del globo
    fondo = np.where(peso > 1e-3, cv2.GaussianBlur(z * fuera[..., None], (0, 0), 90) / np.maximum(peso, 1e-3),
                     np.median(z[fuera > 0], axis=0))
    f[GY0:GY1, GX0:GX1] = (m[..., None] * fondo + (1 - m[..., None]) * z).astype(np.uint8)
    return f


def caja(f):
    obj = (~es_fondo(f)).astype(np.uint8)
    obj = cv2.morphologyEx(obj, cv2.MORPH_OPEN, np.ones((15, 15), np.uint8))
    n, _, st, _ = cv2.connectedComponentsWithStats(obj)
    g = [st[k] for k in range(1, n) if st[k][4] > 20000]
    return (min(s[0] for s in g), max(s[0] + s[2] for s in g),
            min(s[1] for s in g), max(s[1] + s[3] for s in g))


mg = [globo(f) for f in fr]
limpio = [sin_globo(f, m) for f, m in zip(fr, mg)]
x0, x1, y0, y1 = np.array([caja(f) for f in limpio], float).T

# Cámara (encuadre 4:5): ancho que necesita cada cuadro, suavizado ±6 cuadros
k = 6
suave = lambda a, fn: np.array([fn(np.pad(a, k, mode='edge')[i:i + 2 * k + 1]) for i in range(len(a))])
need = np.maximum(x1 - x0 + 2 * MARGEN, (y1 - y0 + 2 * MARGEN) * BW / BH)
w = suave(suave(need, np.max), np.mean)
cx = suave((x0 + x1) / 2, np.mean)
hb = w * BH / BW
# abajo: pegado al borde si las piernas ya llegan abajo; si no, centrado en lo que se ve
bot = suave(np.where(y1 >= H - 2, H, np.minimum(H, (y0 + y1) / 2 + hb / 2)), np.mean)
h = w * ah / aw  # alto real de la ventana: lo que pasa de 4:5 queda arriba
EXT = int(max(0, (h - bot).max()) + 50)

# Cielo de arriba: confeti copiado de los costados del video (que son solo fondo), con el color del centro
ref = lambda img: np.median(img.reshape(-1, 3)[es_fondo(img).reshape(-1)], axis=0)
centro = ref(fr[0][0:40, 800:1100])


def unir(a, b, ov, eje):
    """Pega b después de a (eje 1: a la derecha; eje 0: abajo) con ov px de fundido."""
    t = np.linspace(0, 1, ov)
    t = t[None, :, None] if eje == 1 else t[:, None, None]
    if eje == 1:
        medio = a[:, -ov:] * (1 - t) + b[:, :ov] * t
        return np.concatenate([a[:, :-ov], medio, b[:, ov:]], 1)
    medio = a[-ov:] * (1 - t) + b[:ov] * t
    return np.concatenate([a[:-ov], medio, b[ov:]], 0)


def luz(t):
    """Luz de fondo de una tira, medida solo con el fondo (sin papelitos) y en chico para que sea rápido."""
    hh, ww = t.shape[:2]
    m = es_fondo(t.astype(np.uint8)).astype(float)
    ts = cv2.GaussianBlur(cv2.resize(t * m[..., None], (ww // 8, hh // 8), interpolation=cv2.INTER_AREA), (0, 0), 6)
    ms = cv2.GaussianBlur(cv2.resize(m, (ww // 8, hh // 8), interpolation=cv2.INTER_AREA), (0, 0), 6)
    return cv2.resize(ts / np.maximum(ms, 1e-3)[..., None], (ww, hh), interpolation=cv2.INTER_LINEAR) + 1e-3


def cielo(i):
    """Confeti de los costados del video (solo fondo), tomado de otros momentos para que no se repita."""
    N, OV = len(limpio), 24

    def fila(desfase):
        tiras, j, ancho = None, 0, 0
        while ancho < W + OV:
            f = limpio[(i + desfase + 23 * j) % N].astype(float)
            t = f[100:, 0:260] if j % 2 == 0 else f[100:, 1780:1920]  # sin los rayos de luz de arriba
            t = t / luz(t) * centro  # misma luz pareja que el centro del video
            tiras = t if tiras is None else unir(tiras, t, OV, 1)
            ancho, j = tiras.shape[1], j + 1
        return tiras[:, :W]

    alto = fila(0)
    while alto.shape[0] < EXT:
        alto = unir(fila(41 * (alto.shape[0] // (H - 100))), alto, OV, 0)
    return np.clip(alto[-EXT:], 0, 255)


proc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{OUT_W}x{OUT_H}',
                         '-r', str(fps), '-i', '-', '-i', ENT, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264',
                         '-crf', '24', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k',
                         '-movflags', '+faststart', '-shortest', SAL], stdin=subprocess.PIPE)
union = np.clip(np.arange(H) / 60.0, 0, 1)[:, None, None]  # las primeras filas del video se funden con el cielo
for i, f in enumerate(limpio):
    lienzo = np.empty((EXT + H, W, 3), np.uint8)
    lienzo[:EXT] = cielo(i).astype(np.uint8)
    techo = np.vstack([lienzo[EXT - 1:EXT]] * H).astype(float)  # bajo la unión, el cielo sigue hacia abajo
    lienzo[EXT:] = (union * f + (1 - union) * techo).astype(np.uint8)
    l = max(0, min(W - int(w[i]), int(round(cx[i] - w[i] / 2))))
    b = int(round(bot[i])) + EXT
    rec = lienzo[b - int(round(h[i])):b, l:l + int(w[i])]
    out = cv2.resize(rec, (OUT_W, OUT_H), interpolation=cv2.INTER_AREA)
    if mg[i] is not None:  # el globo, arriba a la derecha de la parte 4:5
        gw = int(OUT_W * 0.42)
        gh = int(gw * (GY1 - GY0) / (GX1 - GX0))
        gx, gy = OUT_W - gw - 6, OUT_H - BASE_H + 6
        img = cv2.resize(fr[i][GY0:GY1, GX0:GX1], (gw, gh), interpolation=cv2.INTER_AREA).astype(float)
        a = cv2.resize(mg[i], (gw, gh))[..., None]
        zona = out[gy:gy + gh, gx:gx + gw].astype(float)
        out[gy:gy + gh, gx:gx + gw] = (a * img + (1 - a) * zona).astype(np.uint8)
    proc.stdin.write(out.tobytes())
proc.stdin.close()
proc.wait()
if FOTO:
    cv2.imwrite(FOTO, out, [cv2.IMWRITE_WEBP_QUALITY, 80])
print('ancho de cámara %.0f–%.0f; cielo máx %.0f px del original' % (w.min(), w.max(), (h - bot).max()))
