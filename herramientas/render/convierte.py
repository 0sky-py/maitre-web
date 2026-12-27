"""Arma la película de un producto con los cuadros que saca Blender. Uso: convierte.py oscuro|claro carpeta_de_png carpeta_de_salida
Deja g.mp4 (ancho, para computadora) y c.mp4 (el centro cuadrado, para celular), y en g/ y c/ 120 cuadros sueltos de
respaldo, para los navegadores que no pueden abrir el video cuadro por cuadro. Las fotos fijas quedan en la carpeta de salida."""
import sys, os, glob, subprocess, tempfile, numpy as np, cv2
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
oscuro, origen, destino = sys.argv[1] == 'oscuro', sys.argv[2], sys.argv[3]
RESPALDO, TOPE = 120, {'g': 6.6e6, 'c': 4.4e6}

def brillo(a):
    """Resplandor suave alrededor de lo que alumbra."""
    f = a.astype(np.float32) / 255; lum = f.max(2, keepdims=True); alto = f * np.clip((lum - .62) / .38, 0, 1) ** 1.5
    ch = cv2.resize(alto, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); h, w = a.shape[:2]; k = h / 900
    g = cv2.GaussianBlur(ch, (0, 0), 1.6 * k) * .34 + cv2.GaussianBlur(ch, (0, 0), 6 * k) * .26 + cv2.GaussianBlur(ch, (0, 0), 18 * k) * .16
    g = cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC); r = 1 - (1 - np.clip(f, 0, 1)) * (1 - np.clip(g, 0, 1)); r[r < .006] = 0
    return (np.clip(r, 0, 1) * 255 + .5).astype(np.uint8)

def abre(p):
    im = Image.open(p).convert('RGBA'); f = Image.new('RGBA', im.size, (0, 0, 0, 255) if oscuro else (255, 255, 255, 255)); f.alpha_composite(im); a = np.asarray(f.convert('RGB')); return brillo(a) if oscuro else a

def suelta(p):
    n = os.path.basename(p)[:-4]; im = Image.open(p)
    if im.mode == 'RGBA' and im.getextrema()[3][0] < 255: im.save(f'{destino}/{n}.webp', quality=86, method=6, alpha_quality=92); return
    Image.fromarray(abre(p) if oscuro else np.asarray(im.convert('RGB'))).save(f'{destino}/{n}.webp', quality=86, method=6)

os.makedirs(destino, exist_ok=True); todas = sorted(glob.glob(origen + '/*.png')); cuadros = [p for p in todas if os.path.basename(p)[:-4].isdigit()]
with ThreadPoolExecutor(4) as ex: list(ex.map(suelta, [p for p in todas if p not in cuadros]))
if cuadros:
    n = len(cuadros); guarda = {round(i * (n - 1) / (RESPALDO - 1)): i for i in range(RESPALDO)}; h, w = abre(cuadros[0]).shape[:2]; x = (w - h) // 2; maestro = tempfile.mktemp('.mkv')
    for k in 'gc': os.makedirs(f'{destino}/{k}', exist_ok=True); [os.remove(f) for f in glob.glob(f'{destino}/{k}/*.webp')]
    # Primero una copia sin pérdida; de ahí salen los dos videos.
    ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', '30', '-i', '-', '-c:v', 'libx264rgb', '-qp', '0', '-preset', 'ultrafast', maestro], stdin=subprocess.PIPE)
    def respaldo(a, i): im = Image.fromarray(a); im.save(f'{destino}/g/{i:03d}.webp', quality=78, method=6); im.crop((x, 0, x + h, h)).save(f'{destino}/c/{i:03d}.webp', quality=70, method=6)
    with ThreadPoolExecutor(4) as ex:
        for i, a in enumerate(ex.map(abre, cuadros)):
            ff.stdin.write(a.tobytes())
            if i in guarda: respaldo(a, guarda[i])
    ff.stdin.close(); ff.wait()
    for k, corte in (('g', ''), ('c', f'crop={h}:{h}:{x}:0,')):
        # Un cuadro completo de cada ocho: así se puede avanzar, regresar o saltar sin esperar.
        for calidad in (17, 18.5, 20, 21.5, 23, 24.5, 26, 28):
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', maestro, '-an', '-vf', corte + 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high', '-level', '4.0', '-crf', str(calidad), '-x264-params', 'keyint=8:min-keyint=8:scenecut=0:bframes=0:aq-mode=3:aq-strength=0.9:ref=3',
                            '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-color_range', 'tv', '-movflags', '+faststart', f'{destino}/{k}.mp4'], check=True)
            t = os.path.getsize(f'{destino}/{k}.mp4'); print(k, 'calidad', calidad, round(t / 1e6, 2), 'MB', flush=True)
            if t <= TOPE[k]: break
    os.remove(maestro)
for k in ('g', 'c', ''): fs = glob.glob(f'{destino}/{k}/*.webp' if k else f'{destino}/*.webp'); print(k or 'fotos', len(fs), round(sum(map(os.path.getsize, fs)) / 1e6, 2), 'MB')
