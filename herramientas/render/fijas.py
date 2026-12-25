"""Fotos fijas de cada producto. Uso: fijas.py volcan|cuarzo carpeta escala muestras [nombres separados por coma]"""
import sys
from base import *
cual, des, esc, mu = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]); solo = sys.argv[5].split(',') if len(sys.argv) > 5 else None
S = limpio(); C = camara(70); os.makedirs(des, exist_ok=True)
def foto(n, w, h, pre, transparente=False):
    if solo and n not in solo: return
    pre(); C.data.sensor_fit = 'VERTICAL'; C.data.sensor_height = 36; s = sacar(os.path.abspath(f'{des}/{n}.png'), round(w * esc), round(h * esc), mu, transparente); print(n, round(s, 1), flush=True)
def pose(az, el, di, c, lente=70, f=None, foco=None, giro=0):
    C.data.lens = lente; c = Vector(c); mira(C, desde(az, el, di, c), c, giro=math.radians(giro)); C.data.dof.use_dof = f is not None
    if f: C.data.dof.aperture_fstop = f; C.data.dof.focus_distance = foco or di
if cual == 'volcan':
    from volcan import *
    G = construir(); E = estudio()
    def base(az, ab=0, fu=0, br=1, **l):
        E['rig'].rotation_euler.z = math.radians(az - 90); abrir(G, ab, fu); brasas(G, br, ab); d = dict(techo=1.6, filo=1.5, bajo=.5, izq=1.4, der=1.4, frente=1.2, medio=.8, espejo=0, calor=0); d.update(l); luces(E, **d); fuerza(E['barrido'], 0)
        for v, a in zip(G['vent'], (.2, 1.1, .5)): v.rotation_euler.z = a
    def facetas(): base(66, techo=2.2, filo=2.6); pose(66, 38, 2.5, (.55, .12, .16), 70, 4, 2.45)
    def cobre(): base(38, 1, izq=1.9, frente=2.0, der=1.6, medio=1.4, filo=1.4); pose(38, 17, 1.75, (1.46, .16, .06), 70, 4, 1.62)
    def espalda():
        base(66, br=.8); E['rig'].rotation_euler.x = 0; pose(62, -40, 4.6, (.0, -.05, -.20), 70); luces(E, bajo=5, izq=2.2, der=2.4, frente=2.2, filo=.6, techo=.2, medio=.2, espejo=0, calor=0)
    def nombre(): base(74, izq=1.6, frente=2.2, filo=2.0, techo=1.8); pose(74, 15, 1.28, (.10, .66, .02), 70, 3.6, 1.24, -16)
    def compra(): base(52); pose(52, 33, 6.6, (0, 0, 0), 70)
    foto('facetas', 1640, 1120, facetas); foto('cobre', 880, 1120, cobre); foto('espalda', 1640, 1120, espalda); foto('nombre', 880, 1120, nombre); foto('compra', 1400, 1000, compra)
else:
    from cuarzo import *
    G = construir(); E = estudio(); w = lambda x, y, z=0: G['raiz'].matrix_world @ Vector((x, y, z)); bpy.context.view_layer.update()
    def base(az, ab=0, claro=0, color='amatista'):
        abrir(G, ab); pinta(G, color); E['mundo'].inputs['Rotation'].default_value = (0, 0, -math.radians(az)); bpy.context.scene.world.node_tree.nodes['extra'].inputs[1].default_value = (claro,) * 3
    def piedra_(): base(-70); pose(-70, 12, 1.06, w(.022, .05, .04), 70, 3.2, 1.04, 86)
    def piedra_c(): base(-66); pose(-66, 14, 2.0, w(.0, .12, .04), 70, 3.2, 1.95)
    def camaras(): base(-52); pose(-54, 14, 1.18, w(.0, .435, .06), 70, 3.6, 1.12)
    def canto(): base(-36, claro=.10); pose(-36, 12, .92, w(.30, .16, .0), 70, 3.6, .86, 12)
    def puerto(): base(-62, claro=.18); pose(-62, -26, 1.02, w(.02, -.72, .0), 70, 4.5, .98)
    def bobina():
        base(-58, 1.0)
        for k in ('camaras', 'espalda'):
            for o in G[k].children_recursive: o.hide_render = True
        pose(-58, 20, 1.55, w(.02, -.10, .26), 70, 5)
    foto('piedra', 2400, 1500, piedra_); foto('piedra-c', 1000, 2000, piedra_c); foto('camaras', 1640, 1120, camaras, True); foto('canto', 880, 1120, canto, True); foto('puerto', 1640, 1120, puerto, True); foto('bobina', 880, 1120, bobina, True)
    for o in bpy.data.objects: o.hide_render = False
    for n in COLORES: foto(n, 1000, 1250, lambda n=n: (base(-64, color=n), pose(-64, 7, 3.25, (0, 0, 0))), True)
