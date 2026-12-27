"""Utilidades comunes: materiales, luces de estudio, formas y render. 1 unidad = 100 mm."""
import bpy, bmesh, math, os, sys, time, warnings
from mathutils import Vector, Matrix, Euler
warnings.filterwarnings("ignore")

def limpio():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.use_adaptive_sampling = True; c.adaptive_threshold = .015
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.sampling_pattern = 'TABULATED_SOBOL'  # con ruido azul, el limpiador deja dibujos en los vidrios
    c.max_bounces = 7; c.diffuse_bounces = 2; c.glossy_bounces = 5; c.transmission_bounces = 6; c.transparent_max_bounces = 8
    c.caustics_reflective = False; c.caustics_refractive = False
    c.sample_clamp_indirect = 6; c.blur_glossy = .5
    s.render.use_persistent_data = True
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
    return s

def pon(o, m=None, suave=True):
    if m is not None:
        o.data.materials.clear(); o.data.materials.append(m)
    if suave and hasattr(o.data, 'polygons'):
        for p in o.data.polygons: p.use_smooth = True
    return o

def mat(nombre, **k):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    for a, v in k.items():
        a = a.replace('_', ' ')
        if a in b.inputs:
            b.inputs[a].default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 else v
        else: print('sin entrada', a)
    return m

def malla(nombre, v, f, m=None, suave=False, padre=None):
    me = bpy.data.meshes.new(nombre); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o)
    pon(o, m, suave)
    if padre: o.parent = padre
    return o

def vacio(nombre, padre=None):
    o = bpy.data.objects.new(nombre, None); bpy.context.collection.objects.link(o)
    if padre: o.parent = padre
    return o

# ---------- contornos en 2D ----------
def rect_redondo(w, h, r, n=10, cx=0, cy=0, exp=2.0):
    """Rectángulo de esquinas redondas. exp > 2 da la curva continua de los teléfonos."""
    p = []
    for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n); c, s = math.cos(a), math.sin(a)
            x = math.copysign(abs(c) ** (2 / exp), c); y = math.copysign(abs(s) ** (2 / exp), s)
            p.append((cx + sx * (w / 2 - r) + r * x, cy + sy * (h / 2 - r) + r * y))
    return p

def circulo(r, n=64, cx=0, cy=0):
    return [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]

def placa(nombre, contornos, grosor, m, z=0, bisel=.006, pasos=3, padre=None):
    """Placa con agujeros y cantos biselados. contornos[0] es el borde; los demás, agujeros. z es el centro."""
    c = bpy.data.curves.new(nombre, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'
    c.extrude = max(grosor / 2 - bisel, 0); c.bevel_depth = bisel; c.bevel_resolution = pasos
    for pts in contornos:
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for q, (x, y) in zip(s.points, pts): q.co = (x, y, 0, 1)
    c.offset = -bisel
    o = bpy.data.objects.new(nombre, c); bpy.context.collection.objects.link(o)
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o); o.location.z = z
    o.data.materials.clear(); o.data.materials.append(m)
    lisos(o)
    if padre: o.parent = padre
    return o

def lisos(o, angulo=32):
    """Suaviza las curvas y deja vivas las aristas de más de tantos grados."""
    me = o.data
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    lim = math.radians(angulo)
    for f in bm.faces: f.smooth = True
    for e in bm.edges: e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0) > lim)
    bm.to_mesh(me); bm.free(); me.update()

def caja(nombre, sx, sy, sz, m, loc=(0, 0, 0), bisel=0, pasos=2, padre=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    if bisel: bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=bisel, segments=pasos, profile=.6, affect='EDGES')
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o); o.location = loc; o.data.materials.append(m)
    if bisel: lisos(o, 40)
    if padre: o.parent = padre
    return o

def cilindro(nombre, r, alto, m, loc=(0, 0, 0), n=64, bisel=0, padre=None, rot=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r, depth=alto)
    if bisel:
        ar = [e for e in bm.edges if len(e.link_faces) == 2 and any(len(f.verts) > 4 for f in e.link_faces)]
        bmesh.ops.bevel(bm, geom=ar, offset=bisel, segments=3, profile=.6, affect='EDGES')
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o); o.location = loc; o.data.materials.append(m)
    if rot: o.rotation_euler = rot
    lisos(o, 35)
    if padre: o.parent = padre
    return o

def torno(nombre, perfil, m, n=96, loc=(0, 0, 0), padre=None, cerrado=False, angulo=28):
    """Gira un perfil (r, z) alrededor de Z."""
    v, f = [], []; k = len(perfil)
    for i in range(n):
        a = 2 * math.pi * i / n; c, s = math.cos(a), math.sin(a)
        v += [(r * c, r * s, z) for r, z in perfil]
    for i in range(n):
        j = (i + 1) % n
        for q in range(k if cerrado else k - 1):
            t = (q + 1) % k; f.append((i * k + q, j * k + q, j * k + t, i * k + t))
    o = malla(nombre, v, f, m, False, padre); o.location = loc; lisos(o, angulo); return o

def tubo(nombre, puntos, r, m, padre=None, res=6, ciclico=False):
    c = bpy.data.curves.new(nombre, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.resolution_u = 10; c.use_fill_caps = True
    s = c.splines.new('BEZIER'); s.bezier_points.add(len(puntos) - 1); s.use_cyclic_u = ciclico
    for q, p in zip(s.bezier_points, puntos): q.co = p; q.handle_left_type = q.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(nombre, c); bpy.context.collection.objects.link(o); c.materials.append(m)
    for s in c.splines: s.use_smooth = True
    if padre: o.parent = padre
    return o

def texto(t, ttf, tam, m, loc=(0, 0, 0), rot=(0, 0, 0), grosor=.002, padre=None, ancho='CENTER', esp=1.0):
    c = bpy.data.curves.new('txt', 'FONT'); c.body = t; c.font = bpy.data.fonts.load(os.path.abspath(ttf), check_existing=True)
    c.size = tam; c.extrude = grosor; c.align_x = ancho; c.align_y = 'CENTER'; c.space_character = esp
    o = bpy.data.objects.new('txt', c); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; c.materials.append(m)
    if padre: o.parent = padre
    return o

# ---------- estudio ----------
def panel(nombre, w, h, fuerza, color=(1, 1, 1), borde=.35, borde_y=None, aire=False):
    """Panel de luz con orillas suaves: en los reflejos se ve como una ventana difusa, no como un rectángulo.
    Con `aire`, solo suma luz: no tapa lo que tiene detrás."""
    m = bpy.data.materials.new(nombre); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    out = t.nodes.new('ShaderNodeOutputMaterial'); em = t.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (*color, 1)
    uv = t.nodes.new('ShaderNodeTexCoord'); sep = t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(uv.outputs['Generated'], sep.inputs[0])
    fac = None
    for eje, b in (('X', borde), ('Y', borde_y if borde_y is not None else borde)):
        d = t.nodes.new('ShaderNodeMath'); d.operation = 'PINGPONG'; d.inputs[1].default_value = .5; t.links.new(sep.outputs[eje], d.inputs[0])
        r = t.nodes.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHERSTEP'; r.inputs['From Min'].default_value = 0; r.inputs['From Max'].default_value = max(b, 1e-3); t.links.new(d.outputs[0], r.inputs['Value'])
        if fac is None: fac = r.outputs[0]
        else:
            mu = t.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; t.links.new(fac, mu.inputs[0]); t.links.new(r.outputs[0], mu.inputs[1]); fac = mu.outputs[0]
    g = t.nodes.new('ShaderNodeMath'); g.name = 'fuerza'; g.operation = 'MULTIPLY'; g.inputs[1].default_value = fuerza; t.links.new(fac, g.inputs[0]); t.links.new(g.outputs[0], em.inputs[1])
    # Solo alumbra por delante.
    geo = t.nodes.new('ShaderNodeNewGeometry'); mix = t.nodes.new('ShaderNodeMixShader'); nada = t.nodes.new('ShaderNodeBsdfTransparent')
    t.links.new(geo.outputs['Backfacing'], mix.inputs[0]); frente = em
    if aire: frente = t.nodes.new('ShaderNodeAddShader'); t.links.new(em.outputs[0], frente.inputs[0]); t.links.new(nada.outputs[0], frente.inputs[1])
    t.links.new(frente.outputs[0], mix.inputs[1]); t.links.new(nada.outputs[0], mix.inputs[2]); t.links.new(mix.outputs[0], out.inputs[0])
    o = malla(nombre, [(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [(0, 1, 2, 3)], m)
    o.visible_camera = False; o.visible_shadow = False
    return o

def fuerza(o, v): o.data.materials[0].node_tree.nodes['fuerza'].inputs[1].default_value = v

def mira(o, desde, hacia=(0, 0, 0), giro=0, frente='-Z'):
    """Coloca un objeto y lo apunta. Los paneles alumbran hacia su +Z; las cámaras miran hacia -Z."""
    d, h = Vector(desde), Vector(hacia); o.location = d
    q = (h - d).to_track_quat(frente, 'Y'); o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = q @ Euler((0, 0, giro)).to_quaternion()
    return o

def camara(lente=70):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); c.lens = lente; c.clip_start = .01
    bpy.context.scene.camera = o; return o

def desde(az, el, dist, centro=(0, 0, 0)):
    a, e = math.radians(az), math.radians(el); c = Vector(centro)
    return c + Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e))) * dist

# ---------- tiempo ----------
def tr(t, a, b):
    """0 antes de a, 1 después de b, con arranque y frenado suaves."""
    x = min(max((t - a) / (b - a), 0), 1); return x * x * x * (x * (x * 6 - 15) + 10)
def mez(a, b, k): return tuple(p + (q - p) * k for p, q in zip(a, b)) if isinstance(a, (tuple, list, Vector)) else a + (b - a) * k
def ruta(t, claves):
    """Interpola con suavidad entre claves (t, valores): curva de Hermite para que la cámara no dé tirones."""
    if t <= claves[0][0]: return claves[0][1]
    if t >= claves[-1][0]: return claves[-1][1]
    for i in range(len(claves) - 1):
        t0, a = claves[i]; t1, b = claves[i + 1]
        if t0 <= t <= t1:
            u = (t - t0) / (t1 - t0); h = t1 - t0
            def tang(j):
                if j == 0 or j == len(claves) - 1: return tuple(0 for _ in a)
                p, q = claves[j - 1], claves[j + 1]
                return tuple((y - x) / (q[0] - p[0]) for x, y in zip(p[1], q[1]))
            ma, mb = tang(i), tang(i + 1)
            h00, h10, h01, h11 = 2*u**3-3*u*u+1, u**3-2*u*u+u, -2*u**3+3*u*u, u**3-u*u
            return tuple(h00*x + h10*h*mx + h01*y + h11*h*my for x, y, mx, my in zip(a, b, ma, mb))

def sacar(ruta_, w, h, muestras, transparente=False):
    s = bpy.context.scene; s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100
    s.cycles.samples = muestras; s.render.film_transparent = transparente
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if transparente else 'RGB'; s.render.image_settings.compression = 15
    s.render.filepath = ruta_; t = time.time(); bpy.ops.render.render(write_still=True); return time.time() - t
