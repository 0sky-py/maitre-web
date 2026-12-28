"""Movimiento exacto de cada parte de la imagen entre un cuadro y el siguiente, sacado del modelo 3D y no de las fotos: los
reflejos engañan a los programas que comparan imágenes. Uso: movimiento.py volcan|cuarzo salida.npy [parte de]
Guarda, por celda, cuántos píxeles avanza lo que se ve ahí (a lo ancho y a lo alto), en el instante de en medio entre los
dos cuadros, y a qué distancia está de la cámara. Donde no hay nada, la distancia es infinita.
Con ese archivo, ../movimiento.py arma el mapa que usa la página."""
import sys, importlib, numpy as np
from embreex import rtcore_scene; from embreex.mesh_construction import TriangleMesh
mod = importlib.import_module(sys.argv[1]); from base import *
parte, de = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1)
CELDA, RAYOS = 10, 4   # píxeles por celda, y rayos por lado en cada una
W, H = mod.ANCHO, mod.ALTO; w, h = W // CELDA, H // CELDA

S = limpio(); G = mod.construir(); E = mod.estudio(); C = camara(70); mod.cuadro(G, E, C, 0); bpy.context.view_layer.update()
# Las piezas son rígidas: su forma se lee una sola vez, y después solo se mueven.
piezas, formas, cajas = [], [], []
for o in bpy.data.objects:
    if o.type in ('EMPTY', 'CAMERA', 'LIGHT') or not o.visible_camera or o.hide_render: continue
    ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh(); me.calc_loop_triangles(); v = np.empty(len(me.vertices) * 3, np.float32); t = np.empty(len(me.loop_triangles) * 3, np.int32)
    if len(t):
        me.vertices.foreach_get('co', v); me.loop_triangles.foreach_get('vertices', t); v = v.reshape(-1, 3); r = rtcore_scene.EmbreeScene(); TriangleMesh(r, v[t.reshape(-1, 3)]); a, b = v.min(0), v.max(0)
        piezas.append(o); formas.append(r); cajas.append(np.array([(x, y, z, 1) for x in (a[0], b[0]) for y in (a[1], b[1]) for z in (a[2], b[2])]))
    ev.to_mesh_clear()
print(len(piezas), 'piezas', flush=True)

def pon_en(i):
    """Dónde está cada pieza vista desde la cámara en el instante i."""
    mod.cuadro(G, E, C, i); bpy.context.view_layer.update(); v = np.array(C.matrix_world.inverted()); return np.stack([v @ np.array(o.matrix_world) for o in piezas])

def pantalla(p):
    f = C.data.lens / C.data.sensor_height * H; z = -p[:, 2]; return np.stack([W / 2 + f * p[:, 0] / z, H / 2 - f * p[:, 1] / z], 1)

paso = CELDA / RAYOS; X, Y = [q.ravel() for q in np.meshgrid((np.arange(w * RAYOS) + .5) * paso, (np.arange(h * RAYOS) + .5) * paso)]; n = X.size
f = C.data.lens / C.data.sensor_height * H; D = np.stack([(X - W / 2) / f, -(Y - H / 2) / f, -np.ones(n)], 1)
def rayos(M):
    """Qué pieza y qué punto de ella se ve en cada lugar, con los rayos saliendo de la cámara."""
    quien = np.full(n, -1); lejos = np.full(n, np.inf); donde = np.zeros((n, 4)); donde[:, 3] = 1
    for j, (m, r, c) in enumerate(zip(M, formas, cajas)):
        q = c @ m.T
        if (q[:, 2] > -.02).any(): toca = np.arange(n)
        else: q = pantalla(q[:, :3]); (x0, y0), (x1, y1) = q.min(0) - 1, q.max(0) + 1; toca = np.nonzero((X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1))[0]
        if not len(toca): continue
        inv = np.linalg.inv(m); d = (D[toca] @ inv[:3, :3].T).astype(np.float32); o = np.broadcast_to(inv[:3, 3].astype(np.float32), d.shape).copy(); s = r.run(o, d, output=1); t = np.where(s['primID'] >= 0, s['tfar'], np.inf)
        g = t < lejos[toca]; k = toca[g]; quien[k] = j; lejos[k] = t[g]; donde[k, :3] = o[g] + d[g] * t[g, None]
    return quien, donde, lejos

sale = {}
for i in range(parte, mod.N - 1, de):
    a, b, m = pon_en(i), pon_en(i + 1), pon_en(i + .5); quien, donde, lejos = rayos(m); ve = quien >= 0; M = np.zeros((n, 2), np.float32)
    if ve.any(): p = donde[ve]; q = quien[ve]; M[ve] = pantalla(np.einsum('nij,nj->ni', b[q], p)[:, :3]) - pantalla(np.einsum('nij,nj->ni', a[q], p)[:, :3])
    # De cada celda se guardan tres: lo más cercano a la cámara, lo de en medio y lo más lejano. Después se elige la que mejor coincide.
    L = lejos.reshape(h, RAYOS, w, RAYOS).transpose(0, 2, 1, 3).reshape(h, w, -1); V = M.reshape(h, RAYOS, w, RAYOS, 2).transpose(0, 2, 1, 3, 4).reshape(h, w, -1, 2)
    orden = L.argsort(2); hay = np.isfinite(L).sum(2); tres = []
    for q in (0, .5, 1):
        k = np.take_along_axis(orden, np.maximum(np.round((hay - 1) * q).astype(int), 0)[..., None], 2); tres.append(np.concatenate([np.take_along_axis(V, k[..., None], 2)[:, :, 0], np.take_along_axis(L, k, 2)], 2))
    sale[i] = np.stack(tres).astype(np.float32)
    if i // de % 20 == 0: print(i, 'cubre', round(float(ve.mean()), 2), 'máx', np.abs(M).max().round(1), flush=True)
np.save(sys.argv[2], np.stack([sale[i] for i in sorted(sale)]))
