"""Pasa los cuadros y las fotos a WebP. Uso: convierte.py oscuro|claro carpeta_de_png carpeta_de_salida
g = cuadros anchos para computadora, c = el centro cuadrado para celular. Las fotos fijas quedan en la carpeta de salida."""
import sys, os, glob, numpy as np, cv2
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
oscuro, origen, destino = sys.argv[1] == 'oscuro', sys.argv[2], sys.argv[3]
def brillo(a):
    """Resplandor suave alrededor de lo que alumbra."""
    f = a.astype(np.float32) / 255; lum = f.max(2, keepdims=True); alto = f * np.clip((lum - .62) / .38, 0, 1) ** 1.5
    ch = cv2.resize(alto, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); h, w = a.shape[:2]; k = h / 900
    g = cv2.GaussianBlur(ch, (0, 0), 1.6 * k) * .34 + cv2.GaussianBlur(ch, (0, 0), 6 * k) * .26 + cv2.GaussianBlur(ch, (0, 0), 18 * k) * .16
    g = cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC); r = 1 - (1 - np.clip(f, 0, 1)) * (1 - np.clip(g, 0, 1)); r[r < .006] = 0
    return (np.clip(r, 0, 1) * 255 + .5).astype(np.uint8)
def uno(p):
    n = os.path.basename(p)[:-4]; im = Image.open(p); cuadro = n.isdigit()
    if im.mode == 'RGBA' and not cuadro: im.save(f'{destino}/{n}.webp', quality=84, method=6, alpha_quality=90); return
    im = im.convert('RGBA'); f = Image.new('RGBA', im.size, (0, 0, 0, 255) if oscuro else (255, 255, 255, 255)); f.alpha_composite(im); a = np.asarray(f.convert('RGB'))
    if oscuro: a = brillo(a)
    im = Image.fromarray(a)
    if not cuadro: im.save(f'{destino}/{n}.webp', quality=84, method=6); return
    w, h = im.size; x = (w - h) // 2; im.save(f'{destino}/g/{n}.webp', quality=78, method=6); im.crop((x, 0, x + h, h)).save(f'{destino}/c/{n}.webp', quality=70, method=6)
for k in 'gc': os.makedirs(f'{destino}/{k}', exist_ok=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(uno, sorted(glob.glob(origen + '/*.png'))))
for k in ('g', 'c', ''): fs = glob.glob(f'{destino}/{k}/*.webp' if k else f'{destino}/*.webp'); print(k or 'fotos', len(fs), round(sum(map(os.path.getsize, fs)) / 1e6, 2), 'MB, el más pesado', max(map(os.path.getsize, fs), default=0) // 1024, 'kB')
