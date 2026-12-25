"""Cuarzo: teléfono original. Parado, con la espalda hacia -Y. La cámara en az=-90 ve la espalda; en az=90, la pantalla."""
from base import *
import numpy as np, random
W, H, T, RE, EXP = .726, 1.512, .078, .118, 2.35
COLORES = {
    'amatista': dict(claro=(.60, .43, .80), hondo=(.17, .07, .36), metal=(.55, .47, .66)),
    'rosa':     dict(claro=(.93, .62, .62), hondo=(.62, .20, .26), metal=(.86, .62, .58)),
    'ahumado':  dict(claro=(.30, .26, .235), hondo=(.040, .032, .028), metal=(.24, .225, .215)),
    'citrino':  dict(claro=(.96, .70, .28), hondo=(.55, .24, .035), metal=(.90, .68, .38)),
}

def entorno():
    """Estudio en una imagen: claro alrededor, oscuro del lado de la cámara y ventanas de luz. Gira con la cámara."""
    w, h = 1024, 512; az = (np.arange(w) + .5) / w * 2 * np.pi - np.pi; el = np.pi / 2 - (np.arange(h) + .5) / h * np.pi  # az=0 es la cámara
    A, E = np.meshgrid(az, el); d = np.arccos(np.clip(np.cos(E) * np.cos(A), -1, 1))
    ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    luz = .05 + .93 * ss(d, .62, 1.55)
    def vent(a0, e0, da, de, f, b=.10):
        k = np.abs(((A - a0 + np.pi) % (2 * np.pi)) - np.pi); q = np.abs(E - e0); return f * (1 - ss(k, da - b, da + b)) * (1 - ss(q, de - b, de + b))
    luz = luz + vent(-1.02, .10, .15, .85, 4.2) + vent(.40, .42, .10, .26, 1.5, .07) + vent(-.30, .62, .20, .07, .9, .05) + vent(1.18, .15, .10, .80, 3.2, .07) + vent(0, 1.12, 1.0, .16, 3.4, .12) + vent(2.5, .2, .35, .7, 1.4) + vent(-2.4, .2, .3, .7, 1.2)
    im = np.stack([luz, luz * .995, luz * 1.0, np.ones_like(luz)], -1).astype(np.float32)[::-1]
    b = bpy.data.images.new('estudio', w, h, alpha=False, float_buffer=True); b.pixels.foreach_set(im.ravel()); b.update(); return b

def mundo(S):
    t = S.world.node_tree; bg = t.nodes['Background']; e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = entorno(); m = t.nodes.new('ShaderNodeMapping'); m.name = 'giro'; c = t.nodes.new('ShaderNodeTexCoord')
    t.links.new(c.outputs['Generated'], m.inputs[0]); t.links.new(m.outputs[0], e.inputs[0]); ex = t.nodes.new('ShaderNodeVectorMath'); ex.name = 'extra'; ex.operation = 'ADD'; ex.inputs[1].default_value = (0, 0, 0); t.links.new(e.outputs[0], ex.inputs[0]); t.links.new(ex.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.0
    S.cycles.film_transparent_glass = False; S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.look = 'None'
    try: S.world.cycles.sampling_method = 'MANUAL'; S.world.cycles.sample_map_resolution = 1024
    except Exception as x: print('mundo', x)
    return m

def piedra():
    m = bpy.data.materials.new('piedra'); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; N = t.nodes.new; L = t.links.new
    tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, .62); mp.inputs['Scale'].default_value = (1.0, .55, 1); L(tc.outputs['Object'], mp.inputs[0])
    # Nubes suaves
    nu = N('ShaderNodeTexNoise'); nu.inputs['Scale'].default_value = 2.6; nu.inputs['Detail'].default_value = 5; nu.inputs['Distortion'].default_value = 1.3; L(mp.outputs[0], nu.inputs[0])
    r1 = N('ShaderNodeMapRange'); r1.inputs['From Min'].default_value = .30; r1.inputs['From Max'].default_value = .72; r1.interpolation_type = 'SMOOTHSTEP'; L(nu.outputs[0], r1.inputs['Value'])
    mc = N('ShaderNodeMix'); mc.data_type = 'RGBA'; mc.name = 'tono'; L(r1.outputs[0], mc.inputs[0])
    # Vetas claras: planos de fractura
    wa = N('ShaderNodeTexNoise'); wa.inputs['Scale'].default_value = 3; wa.inputs['Detail'].default_value = 3; L(mp.outputs[0], wa.inputs[0])
    ad = N('ShaderNodeVectorMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = (.35, .35, .35); L(wa.outputs[1], ad.inputs[0]); L(mp.outputs[0], ad.inputs[2])
    ve = N('ShaderNodeTexVoronoi'); ve.feature = 'DISTANCE_TO_EDGE'; ve.inputs['Scale'].default_value = 2.1; L(ad.outputs[0], ve.inputs[0])
    r2 = N('ShaderNodeMapRange'); r2.inputs['From Min'].default_value = 0; r2.inputs['From Max'].default_value = .011; r2.inputs['To Min'].default_value = .78; r2.inputs['To Max'].default_value = 0; r2.interpolation_type = 'SMOOTHSTEP'; L(ve.outputs[0], r2.inputs['Value'])
    mv = N('ShaderNodeMix'); mv.data_type = 'RGBA'; mv.name = 'veta'; L(r2.outputs[0], mv.inputs[0]); L(mc.outputs[2], mv.inputs[6]); mv.inputs[7].default_value = (1, 1, 1, 1); L(mv.outputs[2], b.inputs['Base Color'])
    # Facetas internas: cada celda refleja hacia un lado distinto, debajo del pulido
    vo = N('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 5.2; L(ad.outputs[0], vo.inputs[0])
    su = N('ShaderNodeVectorMath'); su.operation = 'SUBTRACT'; su.inputs[1].default_value = (.5, .5, .5); L(vo.outputs['Color'], su.inputs[0])
    es = N('ShaderNodeVectorMath'); es.operation = 'SCALE'; es.inputs[3].default_value = .46; L(su.outputs[0], es.inputs[0])
    ge = N('ShaderNodeNewGeometry'); sm = N('ShaderNodeVectorMath'); sm.operation = 'ADD'; L(es.outputs[0], sm.inputs[0]); L(ge.outputs['Normal'], sm.inputs[1]); no = N('ShaderNodeVectorMath'); no.operation = 'NORMALIZE'; L(sm.outputs[0], no.inputs[0]); L(no.outputs[0], b.inputs['Normal'])
    for k, v in (('Roughness', .20), ('Metallic', .18), ('Specular IOR Level', .6), ('Coat Weight', 1), ('Coat Roughness', .025), ('Coat IOR', 1.52), ('Subsurface Weight', .22), ('Subsurface Scale', .06)): b.inputs[k].default_value = v
    b.inputs['Subsurface Radius'].default_value = (1, .7, .8); return m

def pinta(G, nombre=None, a=None, b=None, k=0):
    """Cambia el color de la piedra y del metal. También mezcla dos colores."""
    c = COLORES[nombre] if nombre else {q: mez(COLORES[a][q], COLORES[b][q], k) for q in COLORES[a]}
    t = G['M']['piedra'].node_tree; t.nodes['tono'].inputs[6].default_value = (*c['hondo'], 1); t.nodes['tono'].inputs[7].default_value = (*c['claro'], 1)
    G['M']['metal'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*c['metal'], 1)

def hexagono(r, red, n=8, giro=0):
    """Hexágono de esquinas redondas."""
    p = []; ap = r - red / math.cos(math.radians(30))
    for i in range(6):
        a = math.radians(60 * i + giro); cx, cy = ap * math.cos(a), ap * math.sin(a)
        for j in range(n + 1): q = a + math.radians(-30 + 60 * j / n); p.append((cx + red * math.cos(q), cy + red * math.sin(q)))
    return p

def lente(M, padre, x, y, z, r=.078):
    e = vacio('lente', padre); e.location = (x, y, z)
    torno('aro', [(r, 0), (r + .012, 0), (r + .012, .012), (r + .009, .0165), (r + .002, .0165), (r, .014)], M['metal'], 96, padre=e, cerrado=True)
    torno('pozo', [(r, .012), (r * .90, .0105), (r * .88, .004), (r * .72, .003), (r * .70, -.004), (r * .52, -.005), (r * .50, -.012), (0, -.012)], M['negro'], 96, padre=e)
    for k, (rr, zz, mm) in enumerate(((.66, -.0035, 'len1'), (.47, -.0105, 'len2'))):
        q = [(r * rr * math.sin(a), zz + r * rr * .34 * (math.cos(a) - math.cos(1.15)) / (1 - math.cos(1.15)) * .55) for a in [1.15 * i / 14 for i in range(15)]]; q = [(p[0] / math.sin(1.15), p[1]) for p in q]; torno('len', q, M[mm], 72, padre=e)
    torno('cristal', [(0, .0138), (r + .001, .0138)], M['tapa'], 96, padre=e); return e

def construir():
    M = {}
    M['piedra'] = piedra(); M['metal'] = mat('metal', Base_Color=(.55, .47, .66), Metallic=1, Roughness=.24)
    M['negro'] = mat('negro', Base_Color=(.006, .006, .007), Roughness=.38); M['vidrio'] = mat('vidrio', Base_Color=(.004, .004, .005), Roughness=.03, Coat_Weight=.5, IOR=1.52)
    M['len1'] = mat('len1', Base_Color=(.003, .003, .006), Roughness=.02, Coat_Weight=1, Coat_Tint=(.55, .35, 1), Specular_Tint=(.50, .42, 1), Specular_IOR_Level=.9); M['len2'] = mat('len2', Base_Color=(.004, .010, .012), Roughness=.02, Coat_Weight=1, Specular_Tint=(.25, .9, .75), Specular_IOR_Level=1.0)
    M['tapa'] = bpy.data.materials.new('tapa'); M['tapa'].use_nodes = True; t = M['tapa'].node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); mx = t.nodes.new('ShaderNodeMixShader'); tr_ = t.nodes.new('ShaderNodeBsdfTransparent'); gl = t.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .02; fr = t.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.35
    t.links.new(fr.outputs[0], mx.inputs[0]); t.links.new(tr_.outputs[0], mx.inputs[1]); t.links.new(gl.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], o.inputs[0])
    M['cobre'] = mat('cobre', Base_Color=(.88, .45, .24), Metallic=1, Roughness=.25); M['acero'] = mat('acero', Base_Color=(.62, .62, .65), Metallic=1, Roughness=.28); M['oro'] = mat('oro', Base_Color=(.92, .66, .30), Metallic=1, Roughness=.28)
    M['bateria'] = mat('bateria', Base_Color=(.018, .018, .020), Roughness=.46); M['pcb'] = mat('pcb', Base_Color=(.012, .030, .040), Roughness=.42, Coat_Weight=.3); M['grafito'] = mat('grafito', Base_Color=(.040, .040, .043), Metallic=.6, Roughness=.48)
    M['ferrita'] = mat('ferrita', Base_Color=(.10, .10, .11), Roughness=.5); M['blanco'] = mat('blanco', Base_Color=(.80, .80, .80), Roughness=.5); M['naranja'] = mat('naranja', Base_Color=(.75, .30, .08), Roughness=.45)
    M['pantalla'] = mat('pantalla', Base_Color=(.002, .002, .002), Roughness=.035, IOR=1.5, Coat_Weight=.2)
    raiz = vacio('fono'); raiz.rotation_euler = (math.pi / 2, 0, 0); G = {k: vacio(k, raiz) for k in ('camaras', 'espalda', 'bobina', 'interior', 'marco', 'pantalla')}; G['raiz'] = raiz; G['M'] = M
    cont = lambda d: rect_redondo(W - 2 * d, H - 2 * d, RE - d * .9, 18, exp=EXP)
    HX, HY = 0, .455; hx = lambda r, red: [(HX + x, HY + y) for x, y in hexagono(r, red, 8, 0)]

    # Marco de metal, botones y puerto
    m = G['marco']; placa('marco', [cont(0), cont(.020)], T, M['metal'], 0, .024, 7, m)
    placa('chasis', [cont(.018)], .010, M['grafito'], -.024, .002, 1, m)
    for y, l in ((.20, .13), (.02, .13)): caja('vol', .012, l, .024, M['metal'], (-W / 2 - .001, y, 0), .005, 3, m)
    caja('enc', .012, .20, .024, M['metal'], (W / 2 + .001, .12, 0), .005, 3, m)
    for y in (H / 2 - .20, -H / 2 + .20):
        for s in (-1, 1): caja('ant', .0225, .0085, T + .0006, M['ferrita'], (s * (W / 2 - .0100), y, 0), .0, 1, m)
    placa('usb', [rect_redondo(.094, .034, .0165, 10)], .006, M['negro'], 0, .001, 1, m).matrix_local = Matrix.Translation((0, -H / 2 + .0015, 0)) @ Euler((math.pi / 2, 0, 0)).to_matrix().to_4x4()
    for s in (-1, 1):
        for i in range(5): cilindro('alt', .0085, .006, M['negro'], (s * (.115 + i * .031), -H / 2 + .0012, 0), 20, 0, m, (math.pi / 2, 0, 0))

    # Espalda de piedra
    v = G['espalda']; placa('espalda', [cont(.0035), hx(.236, .060)], .0095, M['piedra'], T / 2 + .0005, .0038, 4, v)
    # Hexágono de las cámaras
    c = G['camaras']; z0 = T / 2 + .004
    placa('bisel', [hx(.262, .066), hx(.244, .058)], .026, M['metal'], z0 + .010, .006, 4, c); placa('tapa', [hx(.2455, .059)], .018, M['vidrio'], z0 + .0115, .003, 2, c)
    for a in (90, 210, 330): lente(M, c, HX + .124 * math.cos(math.radians(a)), HY + .124 * math.sin(math.radians(a)), z0 + .0195)
    cilindro('flash', .023, .003, M['blanco'], (HX, HY, z0 + .0205), 40, .001, c); torno('faro', [(.024, 0), (.029, 0), (.029, .003), (.024, .003)], M['metal'], 48, (HX, HY, z0 + .0195), c, True)
    for a in (30, 150, 270):
        x, y = HX + .108 * math.cos(math.radians(a)), HY + .108 * math.sin(math.radians(a)); caja('mod', .13, .13, .05, M['negro'], (HX + .124 * math.cos(math.radians(a + 60)), HY + .124 * math.sin(math.radians(a + 60)), z0 - .032), .010, 2, c)

    # Carga magnética: aro de imanes y bobina de cobre
    b = G['bobina']; placa('lamina', [rect_redondo(.60, .74, .05, 6, 0, -.16)], .003, M['grafito'], .024, .001, 1, b)
    for i in range(18):
        if i in (13, 14): continue
        a0, a1 = 20 * i + 1.6, 20 * i + 18.4; p = [(.262 * math.cos(math.radians(a)), -.16 + .262 * math.sin(math.radians(a))) for a in np.linspace(a0, a1, 8)] + [(.222 * math.cos(math.radians(a)), -.16 + .222 * math.sin(math.radians(a))) for a in np.linspace(a1, a0, 8)]
        placa('iman', [p], .007, M['acero'], .029, .0015, 1, b)
    esp = [((.070 + .0085 * a / (2 * math.pi)) * math.cos(a), -.16 + (.070 + .0085 * a / (2 * math.pi)) * math.sin(a), .0285) for a in np.linspace(0, 2 * math.pi * 15, 15 * 28)]
    t_ = bpy.data.curves.new('bob', 'CURVE'); t_.dimensions = '3D'; t_.bevel_depth = .0037; t_.bevel_resolution = 2; s = t_.splines.new('POLY'); s.points.add(len(esp) - 1); [setattr(q, 'co', (*p, 1)) for q, p in zip(s.points, esp)]; o = bpy.data.objects.new('bob', t_); bpy.context.collection.objects.link(o); o.parent = b; t_.materials.append(M['cobre'])

    # Interior: batería, placa, cámaras, vibración y altavoz
    n = G['interior']; zf = -.016
    caja('bat', .385, .80, .036, M['bateria'], (-.135, -.16, zf + .020), .010, 3, n); texto('Cuarzo', 'letras/inter-600.ttf', .060, M['blanco'], (-.135, .06, zf + .0384), (0, 0, 0), .0002, n); texto('5,200 mAh', 'letras/inter-600.ttf', .036, M['ferrita'], (-.135, -.02, zf + .0384), (0, 0, 0), .0002, n)
    placa('placa', [rect_redondo(.225, .98, .02, 4, .215, .10)], .007, M['pcb'], zf + .010, .001, 1, n); placa('placa2', [rect_redondo(.62, .10, .02, 4, 0, .665)], .007, M['pcb'], zf + .010, .001, 1, n)
    random.seed(9)
    for x, y, sx, sy in ((.215, .22, .17, .19), (.215, .005, .17, .17), (.215, -.19, .17, .15), (.17, .40, .08, .10), (.27, .40, .07, .10)): caja('blin', sx, sy, .013, M['acero'], (x, y, zf + .020), .004, 2, n)
    caja('soc', .125, .125, .004, M['vidrio'], (.215, .005, zf + .0285), .002, 1, n); texto('CZ1', 'letras/inter-600.ttf', .036, M['acero'], (.215, .005, zf + .0308), (0, 0, 0), .0002, n)
    for _ in range(150):
        x, y = random.uniform(.115, .315), random.uniform(-.37, .57); caja('s', *random.choice(((.010, .006), (.006, .010))), .004, M['naranja'] if random.random() < .5 else M['ferrita'], (x, y, zf + .0155), 0, 1, n)
    for a in (90, 210, 330): caja('cm', .15, .15, .042, M['negro'], (HX + .124 * math.cos(math.radians(a)) , HY + .124 * math.sin(math.radians(a)), zf + .022), .012, 2, n); torno('cmr', [(.045, 0), (.062, 0), (.062, .006), (.045, .006)], M['oro'], 48, (HX + .124 * math.cos(math.radians(a)), HY + .124 * math.sin(math.radians(a)), zf + .043), n, True)
    caja('vib', .24, .085, .034, M['acero'], (-.19, -.645, zf + .019), .010, 3, n); caja('alt', .24, .12, .032, M['negro'], (.19, -.645, zf + .018), .012, 3, n)
    tubo('flex', [(-.02, -.10, zf + .030), (.05, -.08, zf + .040), (.11, -.10, zf + .022)], .010, M['naranja'], n)

    # Pantalla
    p = G['pantalla']; placa('cristal', [cont(.0035)], .0095, M['vidrio'], -T / 2 - .0005, .0038, 4, p)
    q = placa('oled', [rect_redondo(W - .046, H - .046, RE - .020, 18, exp=EXP)], .0006, M['pantalla'], -T / 2 - .0055, .0001, 1, p); uv = q.data.uv_layers.new(name='uv')
    for lz in q.data.loops: co = q.data.vertices[lz.vertex_index].co; uv.data[lz.index].uv = (.5 - co.x / (W - .046), .5 + co.y / (H - .046))
    cilindro('selfie', .0175, .0008, M['negro'], (0, H / 2 - .068, -T / 2 - .0060), 40, 0, p); G['oled'] = q
    placa('panel', [cont(.030)], .004, M['acero'], -T / 2 + .010, .001, 1, p)
    if os.path.exists('fondo.png'):
        t = M['pantalla'].node_tree; im = t.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.abspath('fondo.png')); t.links.new(im.outputs[0], t.nodes['Principled BSDF'].inputs['Emission Color']); t.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
    pinta(G, 'amatista'); return G

def abrir(G, e):
    for k, z in (('camaras', .86), ('espalda', .56), ('bobina', .27), ('interior', 0), ('marco', -.22), ('pantalla', -.54)): G[k].location.z = z * e

def estudio(): return {'mundo': mundo(bpy.context.scene)}

N = 120; ANCHO, ALTO, MUESTRAS = 1600, 1000, 40
def cuadro(G, E, C, i, n=N):
    t = i / (n - 1); ab = tr(t, .24, .43) * (1 - tr(t, .57, .74)); on = 0
    az, el, di, gz = ruta(t, [(0, (-126, 5, 3.45, 0)), (.21, (-70, 9, 3.45, 0)), (.43, (-47, 15, 4.35, 0)), (.57, (-37, 13, 4.35, 0)), (.78, (0, 1, 3.5, 0)), (.84, (6, 1, 3.5, 0)), (1, (90, 0, 3.45, 0))])
    c = G['raiz'].matrix_world @ Vector((0, 0, .10 * ab)); C.data.sensor_fit = 'VERTICAL'; C.data.sensor_height = 36; mira(C, desde(az, el, di, c), c); abrir(G, ab)
    E['mundo'].inputs['Rotation'].default_value = (0, 0, -math.radians(az)); b = G['M']['pantalla'].node_tree.nodes['Principled BSDF']; b.inputs['Emission Strength'].default_value = on
    k = .42 * tr(t, .62, .76) * (1 - tr(t, .84, .93)); bpy.context.scene.world.node_tree.nodes['extra'].inputs[1].default_value = (k, k, k * 1.02)
    bpy.context.scene.render.film_transparent = True
