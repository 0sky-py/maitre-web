"""Saca los cuadros de una película. Uso: pelicula.py volcan|cuarzo carpeta [parte de]
Con parte y de, varias computadoras se reparten el trabajo: pelicula.py volcan cuadros 0 8 hace uno de cada ocho."""
import sys, importlib, os
mod = importlib.import_module(sys.argv[1]); from base import *
des = os.path.abspath(sys.argv[2]); os.makedirs(des, exist_ok=True); parte, de = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1)
S = limpio(); G = mod.construir(); E = mod.estudio(); C = camara(70)
for i in range(parte, mod.N, de):
    r = f'{des}/{i:03d}.png'
    if os.path.exists(r): continue
    mod.cuadro(G, E, C, i); s = sacar(r + '.tmp.png', mod.ANCHO, mod.ALTO, mod.MUESTRAS, sys.argv[1] == 'cuarzo'); os.replace(r + '.tmp.png', r); print(i, round(s, 1), flush=True)
