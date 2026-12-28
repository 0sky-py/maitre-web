"""Calcula hacia dónde se mueve cada parte de la imagen entre un cuadro de la película y el siguiente, y lo guarda en un mapa.
Con él, la página arma los momentos de en medio y el producto se mueve de corrido a cualquier velocidad, hasta detenerse.

    python3 herramientas/movimiento.py public/max/nombre [modelo.npy]

Lee g.mp4 (1600x1000) y deja g-mapa.webp y c-mapa.webp. Necesita ffmpeg y: pip install numpy opencv-python-headless pillow
Con un video basta. Si el producto se hizo en 3D, modelo.npy trae el movimiento exacto (lo saca render/movimiento.py): entonces,
en cada zona se queda el que mejor coincide, porque los reflejos engañan al cálculo que solo mira las fotos."""
import sys, os, subprocess, numpy as np, cv2
from functools import lru_cache
from multiprocessing import get_context
from PIL import Image

W, H, CELDA = 1600, 1000, 10          # Una medida de movimiento por cada 10 x 10 píxeles.
TOPE = 64.0                           # Movimiento más grande que cabe, en píxeles del cuadro.
COLUMNAS = {'g': 25, 'c': 40}         # Mosaicos por renglón: ninguna imagen pasa de 4096, el tope de muchos teléfonos.
w, h = W // CELDA, H // CELDA
cv2.setNumThreads(1)

@lru_cache
def rejilla(alto, ancho): y, x = np.mgrid[0:alto, 0:ancho].astype(np.float32); return x, y

def mueve(im, u, v):
    x, y = rejilla(*u.shape); return cv2.remap(im, cv2.add(x, u), cv2.add(y, v), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

def de_fotos(a, b):
    """Movimiento en el instante de en medio, comparando las dos fotos: a(x - M/2) = b(x + M/2)."""
    a, b = [cv2.resize(q, (W // 2, H // 2), interpolation=cv2.INTER_AREA) for q in (a, b)]; d = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    d.setFinestScale(0); d.setUseSpatialPropagation(True); d.setVariationalRefinementIterations(8); ida, vuelta = d.calc(a, b, None), d.calc(b, a, None); M = np.zeros_like(ida)
    for _ in range(4): M = (mueve(ida, -M[..., 0] / 2, -M[..., 1] / 2) - mueve(vuelta, M[..., 0] / 2, M[..., 1] / 2)) / 2
    return cv2.resize(M * 2, (w, h), interpolation=cv2.INTER_AREA)

def llena(M, peso):
    """Donde no hay producto copia el movimiento de lo más cercano, para que las orillas se muevan enteras."""
    niveles = [(M * peso[..., None], peso)]
    while min(niveles[-1][1].shape) > 2:
        a, b = niveles[-1]; s = ((b.shape[1] + 1) // 2, (b.shape[0] + 1) // 2); niveles.append((cv2.resize(a, s, interpolation=cv2.INTER_AREA), cv2.resize(b, s, interpolation=cv2.INTER_AREA)))
    a, b = niveles[-1]; r = a / np.maximum(b, 1e-6)[..., None]
    for a, b in niveles[-2::-1]: r = cv2.resize(r, b.shape[::-1], interpolation=cv2.INTER_LINEAR); k = np.clip(b * 4, 0, 1)[..., None]; r = a / np.maximum(b, 1e-6)[..., None] * k + r * (1 - k)
    return r

def combina(a, b, F, T):
    """En cada celda prueba lo que dice el modelo (lo cercano, lo de en medio, lo lejano y las celdas vecinas) y lo que dicen
    las fotos, y se queda con el movimiento que mejor hace coincidir los dos cuadros. En empate gana el modelo."""
    cerca = T[0, ..., :2]; hay = np.isfinite(T[0, ..., 2]); P, V = np.pad(cerca, ((1, 1), (1, 1), (0, 0))), np.pad(hay, 1); base = np.where(hay[..., None], cerca, F)
    opciones = [(T[k, ..., :2], c, hay) for k, c in enumerate((0, .15, .3))] + [(P[1 + y:h + 1 + y, 1 + x:w + 1 + x], .35, V[1 + y:h + 1 + y, 1 + x:w + 1 + x]) for y in (-1, 0, 1) for x in (-1, 0, 1) if x or y] + [(F, .8, np.ones_like(hay))]
    mejor = np.full((h, w), 1e9, np.float32); R = np.zeros((h, w, 2), np.float32)
    for M, castigo, vale in opciones:
        u, v = [cv2.resize(M[..., q].astype(np.float32) / 2, (W, H), interpolation=cv2.INTER_NEAREST) for q in (0, 1)]; e = cv2.absdiff(mueve(a, -u, -v), mueve(b, u, v)).astype(np.float32)
        e = cv2.resize(e, (w, h), interpolation=cv2.INTER_AREA) + castigo + .12 * np.minimum(np.linalg.norm(M - base, axis=2), 12); e[~vale] = 1e9; g = e < mejor; mejor[g] = e[g]; R[g] = M[g]
    return llena(R, cv2.dilate(hay.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32))

def uno(caso):
    a, b, T = caso; F = de_fotos(a, b); return F if T is None else combina(a, b, F, T)

def grises(ruta):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', ruta, '-vf', 'format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    while len(b := p.stdout.read(W * H)) == W * H: yield np.frombuffer(b, np.uint8).reshape(H, W)

if __name__ == '__main__':
    carpeta = sys.argv[1]; C = list(grises(f'{carpeta}/g.mp4')); T = np.load(sys.argv[2]) if len(sys.argv) > 2 else [None] * (len(C) - 1); assert len(C) == len(T) + 1 > 1, 'El video y el modelo no tienen los mismos cuadros'
    with get_context('spawn').Pool() as p: F = np.stack(list(p.imap(uno, zip(C, C[1:], T), chunksize=4)))
    # De 1 a 255, con 128 = quieto. Se guarda la raíz: así los movimientos chicos quedan muy finos.
    Q = np.clip(np.round(128 + 127 * np.sign(F) * np.sqrt(np.minimum(np.abs(F), TOPE) / TOPE)), 1, 255).astype(np.uint8)
    for k, corte in (('g', slice(None)), ('c', slice((W - H) // 2 // CELDA, (W + H) // 2 // CELDA))):
        T = Q[:, :, corte]; n, alto, ancho, _ = T.shape; col = COLUMNAS[k]; mosaico = np.full((-(-2 * n // col) * alto, col * ancho), 128, np.uint8)
        # Primero todos los movimientos a lo ancho y después todos los de arriba a abajo.
        for i in range(2 * n): r, c = divmod(i, col); mosaico[r * alto:(r + 1) * alto, c * ancho:(c + 1) * ancho] = T[i % n, :, :, i // n]
        sale = f'{carpeta}/{k}-mapa.webp'; Image.fromarray(mosaico).convert('RGB').save(sale, quality=85, method=6); print(sale, mosaico.shape[::-1], round(os.path.getsize(sale) / 1e3), 'KB')
