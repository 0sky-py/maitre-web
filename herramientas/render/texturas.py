"""Texturas propias de la placa y del chip, dibujadas a mano con código."""
import numpy as np, random, math
from PIL import Image, ImageDraw, ImageFilter
def placa_pcb(ruta, W=4200, H=2400):
    random.seed(7); esc = W / 2.1  # px por unidad
    im = Image.new('RGB', (W, H), (9, 10, 12)); d = ImageDraw.Draw(im)
    def buses(cx, cy, n, dirx, diry, largo, paso, color, g=3):
        # Grupo de pistas paralelas con un quiebre a 45 grados.
        q = random.uniform(.2, .55) * largo
        for i in range(n):
            o = (i - n / 2) * paso; x, y = cx + (0 if dirx else o), cy + (o if dirx else 0)
            p = [(x, y)]
            if dirx: x += dirx * (q + o * .4); p.append((x, y)); dy = random.choice((-1, 1)) * 0 + 160; x += dirx * dy; y += dy; p.append((x, y)); x += dirx * (largo - q); p.append((x, y))
            else: y += diry * (q + o * .4); p.append((x, y)); dx = 160; y += diry * dx; x += dx; p.append((x, y)); y += diry * (largo - q); p.append((x, y))
            d.line(p, fill=color, width=g, joint='curve')
    c1, c2 = (20, 24, 28), (27, 31, 35)
    gx, gy = int((-.55 + 1.6) * esc), int(H / 2 - .02 * esc)
    for k in range(46):
        a = random.choice(((1, 0), (-1, 0), (0, 1), (0, -1)))
        buses(gx + random.uniform(-700, 700), gy + random.uniform(-600, 600), random.choice((6, 9, 14, 20)), a[0], a[1], random.uniform(300, 1200), random.choice((11, 14)), random.choice((c1, c2)))
    for k in range(30):
        buses(random.uniform(0, W), random.uniform(0, H), random.choice((3, 5, 8)), random.choice((1, -1)), 0, random.uniform(200, 900), 16, c1, 5)
    for k in range(5200):
        x, y = random.uniform(0, W), random.uniform(0, H); r = random.choice((3, 4, 5)); d.ellipse((x - r, y - r, x + r, y + r), fill=(70, 58, 38)); d.ellipse((x - r / 2, y - r / 2, x + r / 2, y + r / 2), fill=(6, 6, 7))
    im.save(ruta)
def chip(ruta, W=2800, H=2600):
    rng = np.random.default_rng(11); im = np.zeros((H, W, 3), np.float32); im[:] = (.20, .19, .21)
    def ruido(h, w, e): 
        a = rng.random((max(h // e, 1) + 1, max(w // e, 1) + 1)); return np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((w, h), Image.NEAREST), np.float32) / 255
    def bloque(x, y, w, h, base, tipo):
        x, y, w, h = map(int, (x, y, w, h)); yy, xx = np.mgrid[0:h, 0:w]; b = np.ones((h, w), np.float32)
        if tipo == 'sram': b = .72 + .28 * ((xx // 6 % 2) ^ (yy // 10 % 2)); b *= np.where(xx % 72 < 5, .45, 1) * np.where(yy % 96 < 6, .5, 1)
        elif tipo == 'logica': b = .55 + .6 * ruido(h, w, 5) * ruido(h, w, 23); b *= np.where(yy % 7 < 1, .7, 1)
        elif tipo == 'bus': b = .6 + .4 * (xx // 4 % 2)
        c = np.array(base, np.float32)[None, None] * b[..., None] * (1 + .10 * (ruido(h, w, 60)[..., None] - .5)); im[y:y + h, x:x + w] = c
        m = 5; im[y:y + m, x:x + w] *= .35; im[y:y + h, x:x + m] *= .35
    mar = 60; bloque(mar, mar, W - 2 * mar, 150, (.42, .30, .20), 'sram'); bloque(mar, H - mar - 150, W - 2 * mar, 150, (.42, .30, .20), 'sram')
    bloque(mar, 230, 130, H - 460, (.34, .27, .24), 'bus'); bloque(W - mar - 130, 230, 130, H - 460, (.34, .27, .24), 'bus')
    cx = W // 2; bloque(cx - 150, 230, 300, H - 460, (.30, .24, .30), 'logica')
    tonos = [(.50, .30, .20), (.36, .24, .36), (.24, .30, .42), (.46, .34, .20)]
    an, al = (cx - 150 - 210 - 20) / 2, (H - 460) / 4
    for lado in (0, 1):
        x0 = 205 if lado == 0 else cx + 165
        for f in range(4):
            for c in range(2):
                X, Y = x0 + c * an, 235 + f * al; t = tonos[(f + c + lado) % 4]; w, h = an - 14, al - 14
                if c == lado: X = X
                bloque(X, Y, w, h, tuple(v * .8 for v in t), 'logica')
                for i in range(3):
                    for j in range(2):
                        bx, by, bw, bh = X + 14 + i * (w - 20) / 3, Y + 14 + j * (h - 20) / 2, (w - 20) / 3 - 10, (h - 20) / 2 - 10
                        bloque(bx, by, bw, bh * .52, tuple(v * 1.1 for v in t), 'sram'); bloque(bx, by + bh * .55, bw * .62, bh * .43, tuple(np.array(t) * (.8, 1, 1.25)), 'logica'); bloque(bx + bw * .66, by + bh * .55, bw * .32, bh * .43, tuple(np.array(t) * (1.2, .95, .8)), 'bus')
    # Tono continuo en diagonal, como el brillo de una oblea: brasa, magenta, violeta y azul.
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); u = np.clip((xx / W * .55 + yy / H * .45), 0, 1); u = np.clip(u + .05 * np.sin(yy / H * 9) * np.cos(xx / W * 7), 0, 1)
    pal = np.array([(1.0, .62, .22), (1.0, .36, .20), (.86, .26, .46), (.50, .30, .82), (.24, .46, .95)], np.float32); k = u * (len(pal) - 1); i = np.clip(k.astype(int), 0, len(pal) - 2); fr = (k - i)[..., None]; tono = pal[i] * (1 - fr) + pal[i + 1] * fr
    gris = im.mean(2, keepdims=True); im = np.clip(gris * 2.5, 0, 1.25) * (tono * .86 + .10) * .82 + im * .12
    Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(ruta)
if __name__ == '__main__':
    placa_pcb('pcb.png'); chip('chip.png')
