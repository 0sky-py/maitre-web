"""Cuarzo: teléfono original, en vidrio mate y aluminio del mismo tono. Parado, con la espalda hacia -Y.
La cámara en az=-90 ve la espalda; en az=90, la pantalla. En el modelo, x va a la derecha viendo la espalda y z sale de ella."""
from base import *
import numpy as np, random
W, H, T, RE, EXP = .718, 1.500, .078, .124, 2.30
COLORES = {
    'amatista': dict(vidrio=(.520, .410, .740), metal=(.560, .480, .710)),
    'rosa':     dict(vidrio=(.830, .520, .530), metal=(.850, .600, .590)),
    'ahumado':  dict(vidrio=(.030, .030, .034), metal=(.150, .150, .162)),
    'citrino':  dict(vidrio=(.860, .640, .310), metal=(.880, .700, .430)),
}
# Isla de las cámaras: un hexágono suave arriba a la izquierda, tallado del mismo vidrio.
R_ISLA, R_ESQ, ALZA = .186, .078, .0125
CX, CY = -W / 2 + .040 + R_ISLA * math.cos(math.radians(30)), H / 2 - .040 - R_ISLA * .955
LENTES = [(CX + .094 * math.cos(math.radians(a)), CY + .094 * math.sin(math.radians(a))) for a in (90, 210, 330)]
Z_VIDRIO = T / 2 + .0012

# ---------- estudio ----------
def entorno():
    """Estudio en una imagen: fondo claro, oscuro del lado de la cámara y ventanas de luz de orillas suaves. Gira con la cámara."""
    w, h = 1024, 512; az = (np.arange(w) + .5) / w * 2 * np.pi - np.pi; el = np.pi / 2 - (np.arange(h) + .5) / h * np.pi  # az=0 es la cámara
    A, E = np.meshgrid(az, el); d = np.arccos(np.clip(np.cos(E) * np.cos(A), -1, 1))
    ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    luz = .16 + .30 * ss(d, .60, 1.50)
    def vent(a0, e0, da, de, f, b=.10):
        k = np.abs(((A - a0 + np.pi) % (2 * np.pi)) - np.pi); q = np.abs(E - e0); return f * (1 - ss(k, da - b, da + b)) * (1 - ss(q, de - b, de + b))
    # Ventanas grandes a los lados y arriba; una chica cerca de la cámara, que deja un destello en los lentes.
    luz = luz + vent(-.98, .14, .24, .95, 4.6, .20) + vent(.96, .10, .14, .95, 3.4, .12) + vent(0, 1.14, 1.0, .20, 3.6, .16) + vent(-.34, .52, .10, .07, 6.0, .04)
    # Detrás del teléfono, franjas angostas: recorren el canto del metal mientras gira.
    luz = luz + vent(2.38, .1, .10, 1.1, 2.6, .08) + vent(-2.30, .1, .12, 1.1, 2.4, .09) + vent(3.05, .1, .10, 1.1, 1.4, .08)
    im = np.stack([luz, luz * .997, luz * 1.004, np.ones_like(luz)], -1).astype(np.float32)[::-1]
    b = bpy.data.images.new('estudio', w, h, alpha=False, float_buffer=True); b.pixels.foreach_set(im.ravel()); b.update(); return b

def mundo(S):
    t = S.world.node_tree; bg = t.nodes['Background']; e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = entorno(); m = t.nodes.new('ShaderNodeMapping'); m.name = 'giro'; c = t.nodes.new('ShaderNodeTexCoord')
    t.links.new(c.outputs['Generated'], m.inputs[0]); t.links.new(m.outputs[0], e.inputs[0]); ex = t.nodes.new('ShaderNodeVectorMath'); ex.name = 'extra'; ex.operation = 'ADD'; ex.inputs[1].default_value = (0, 0, 0); t.links.new(e.outputs[0], ex.inputs[0]); t.links.new(ex.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.0
    S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.look = 'None'
    try: S.world.cycles.sampling_method = 'MANUAL'; S.world.cycles.sample_map_resolution = 1024
    except Exception as x: print('mundo', x)
    return m

# ---------- piezas ----------
def hexagono(r, red, n=12, giro=30, cx=0, cy=0):
    """Hexágono de esquinas redondas."""
    p = []; ap = r - red
    for i in range(6):
        a = math.radians(60 * i + giro); x, y = ap * math.cos(a), ap * math.sin(a)
        for j in range(n + 1): q = a + math.radians(-30 + 60 * j / n); p.append((cx + x + red * math.cos(q), cy + y + red * math.sin(q)))
    return p

def capas(nombre, niveles, m, padre=None):
    """Une contornos del mismo número de puntos, uno encima de otro: [(puntos, z), ...]."""
    v, f = [], []; k = len(niveles[0][0])
    for pts, z in niveles: v += [(x, y, z) for x, y in pts]
    for i in range(len(niveles) - 1):
        for q in range(k): t = (q + 1) % k; f.append((i * k + q, i * k + t, (i + 1) * k + t, (i + 1) * k + q))
    o = malla(nombre, v, f, m, False, padre); lisos(o, 50); return o

def cortes(nombre, base, cajas, m, padre):
    """Deja solo las partes de `base` que caen dentro de las cajas: así las líneas de antena siguen la curva del marco."""
    junto = []
    for c in cajas:
        o = base.copy(); o.data = base.data.copy(); bpy.context.collection.objects.link(o); b = o.modifiers.new('b', 'BOOLEAN'); b.operation = 'INTERSECT'; b.solver = 'EXACT'; b.object = c
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); n = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(n); n.data.materials.clear(); n.data.materials.append(m); n.parent = padre; lisos(n, 30); junto.append(n)
    for c in cajas: bpy.data.objects.remove(c)
    bpy.data.objects.remove(base); return junto

def pastilla(nombre, largo, x, y, lado, M, padre):
    """Botón lateral, apenas salido, con su ranura oscura alrededor."""
    g = Matrix.Translation((x, y, 0)) @ Euler((0, math.pi / 2 * lado, 0)).to_matrix().to_4x4()
    placa(nombre + '_r', [rect_redondo(.0345, largo + .0065, .0172, 8)], .0012, M['negro'], 0, .0002, 1, padre).matrix_local = g @ Matrix.Translation((0, 0, .0001))
    placa(nombre, [rect_redondo(.0285, largo, .0142, 8)], .0070, M['metal'], 0, .0016, 3, padre).matrix_local = g @ Matrix.Translation((0, 0, .0006))

def lente(M, padre, x, y, z):
    """Lente con aro pulido, tapa de zafiro y vidrios con recubrimiento. z es la cara de la isla."""
    e = vacio('lente', padre); e.location = (x, y, z); r = .0590
    torno('aro', [(r, -.006), (r + .0100, -.006), (r + .0100, .0066), (r + .0092, .0082), (r + .0076, .0092), (r + .0024, .0092), (r + .0006, .0084), (r, .0070)], M['pulido'], 120, padre=e, cerrado=True, angulo=40)
    torno('borde', [(r, .0062), (.0510, .0060), (.0500, .0052)], M['laca'], 120, padre=e)
    torno('pozo', [(.0500, .0052), (.0492, .0020), (.0432, .0014), (.0424, -.0030), (.0366, -.0036), (.0358, -.0086), (.0290, -.0092), (.0284, -.0150), (.0170, -.0158), (.0164, -.0210), (0, -.0212)], M['negro'], 120, padre=e, angulo=20)
    for i, (rr, zz, alto, mm) in enumerate(((.0420, -.0046, .0056, 'len1'), (.0284, -.0148, .0050, 'len2'), (.0160, -.0206, .0036, 'len3'))):
        torno('len', [(rr * math.sin(a) / math.sin(1.1), zz + alto * (math.cos(a) - math.cos(1.1)) / (1 - math.cos(1.1))) for a in [1.1 * j / 18 for j in range(19)]], M[mm], 96, padre=e)
    torno('zafiro', [(0, .0072), (r + .0004, .0072)], M['tapa'], 96, padre=e); return e

def vidrio_tapa():
    m = bpy.data.materials.new('tapa'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); mx = t.nodes.new('ShaderNodeMixShader'); tr_ = t.nodes.new('ShaderNodeBsdfTransparent'); gl = t.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .015; fr = t.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.19
    t.links.new(fr.outputs[0], mx.inputs[0]); t.links.new(tr_.outputs[0], mx.inputs[1]); t.links.new(gl.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], o.inputs[0]); return m

def satinado(nombre, rugoso, **k):
    """Metal con grano finísimo: la luz se estira a lo largo del marco."""
    m = mat(nombre, Metallic=1, Roughness=rugoso, **k); t = m.node_tree; b = t.nodes['Principled BSDF']; tc = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (6, 6, 900); no = t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1; no.inputs['Detail'].default_value = 2
    mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = rugoso - .035; mr.inputs['To Max'].default_value = rugoso + .035; t.links.new(tc.outputs['Object'], mp.inputs[0]); t.links.new(mp.outputs[0], no.inputs[0]); t.links.new(no.outputs[0], mr.inputs['Value']); t.links.new(mr.outputs[0], b.inputs['Roughness']); return m

def pinta(G, nombre=None, a=None, b=None, k=0):
    """Cambia el color del vidrio y del metal. También mezcla dos colores."""
    c = COLORES[nombre] if nombre else {q: mez(COLORES[a][q], COLORES[b][q], k) for q in COLORES[a]}; P = lambda n: G['M'][n].node_tree.nodes['Principled BSDF'].inputs['Base Color']
    P('vidrio').default_value = (*c['vidrio'], 1); P('isla').default_value = (*(q * .94 for q in c['vidrio']), 1); P('metal').default_value = (*c['metal'], 1); P('pulido').default_value = (*mez(c['metal'], (.86, .86, .88), .30), 1); P('antena').default_value = (*(q * .78 for q in c['metal']), 1)

def construir():
    M = {}
    M['vidrio'] = mat('vidrio', Base_Color=(.5, .4, .7), Metallic=.30, Roughness=.37, Specular_IOR_Level=.5); M['isla'] = mat('isla', Base_Color=(.5, .4, .7), Metallic=.25, Roughness=.28, Specular_IOR_Level=.55, Coat_Weight=.6, Coat_Roughness=.05, Coat_IOR=1.45)
    M['metal'] = satinado('metal', .27, Base_Color=(.56, .48, .71)); M['pulido'] = mat('pulido', Base_Color=(.7, .66, .8), Metallic=1, Roughness=.10); M['antena'] = mat('antena', Base_Color=(.4, .35, .5), Roughness=.42)
    M['negro'] = mat('negro', Base_Color=(.006, .006, .007), Roughness=.36); M['laca'] = mat('laca', Base_Color=(.004, .004, .005), Roughness=.05, Coat_Weight=.6); M['frente'] = mat('frente', Base_Color=(.004, .004, .005), Roughness=.03, Coat_Weight=.5, IOR=1.52)
    M['len1'] = mat('len1', Base_Color=(.003, .003, .006), Roughness=.012, Coat_Weight=1, Coat_Tint=(.50, .34, 1), Specular_Tint=(.46, .40, 1), Specular_IOR_Level=.95); M['len2'] = mat('len2', Base_Color=(.004, .008, .012), Roughness=.012, Coat_Weight=1, Specular_Tint=(.22, .85, .80), Specular_IOR_Level=1.0); M['len3'] = mat('len3', Base_Color=(.010, .004, .008), Roughness=.012, Coat_Weight=1, Specular_Tint=(1, .45, .55), Specular_IOR_Level=1.0)
    M['tapa'] = vidrio_tapa(); M['cobre'] = mat('cobre', Base_Color=(.88, .45, .24), Metallic=1, Roughness=.25); M['acero'] = mat('acero', Base_Color=(.60, .60, .63), Metallic=1, Roughness=.30); M['oro'] = mat('oro', Base_Color=(.92, .66, .30), Metallic=1, Roughness=.28)
    M['bateria'] = mat('bateria', Base_Color=(.020, .020, .022), Roughness=.50); M['pcb'] = mat('pcb', Base_Color=(.010, .016, .024), Roughness=.42, Coat_Weight=.3); M['grafito'] = mat('grafito', Base_Color=(.045, .045, .049), Metallic=.6, Roughness=.46)
    M['ferrita'] = mat('ferrita', Base_Color=(.10, .10, .11), Roughness=.5); M['blanco'] = mat('blanco', Base_Color=(.80, .80, .80), Roughness=.5); M['flex'] = mat('flex', Base_Color=(.52, .26, .06), Roughness=.40, Coat_Weight=.3); M['luzflash'] = mat('luzflash', Base_Color=(.92, .88, .70), Roughness=.22, Coat_Weight=1)
    M['pantalla'] = mat('pantalla', Base_Color=(.002, .002, .002), Roughness=.035, IOR=1.5, Coat_Weight=.2)
    raiz = vacio('fono'); raiz.rotation_euler = (math.pi / 2, 0, 0); G = {k: vacio(k, raiz) for k in ('espalda', 'camaras', 'bobina', 'interior', 'marco', 'pantalla')}; G['raiz'] = raiz; G['M'] = M
    cont = lambda d: rect_redondo(W - 2 * d, H - 2 * d, RE - d * .9, 24, exp=EXP); hx = lambda d=0: hexagono(R_ISLA + d, R_ESQ + d, 12, 30, CX, CY); hoyos = [circulo(.0600, 72, x, y) for x, y in LENTES]

    # Marco de aluminio de cantos planos, con botones, líneas de antena, puerto y altavoces
    m = G['marco']; TM = T - .0056; placa('marco', [cont(0), cont(.024)], TM, M['metal'], 0, .0105, 8, m); placa('chasis', [cont(.020)], .010, M['grafito'], -.022, .002, 1, m)
    linea = placa('linea', [cont(-.00022), cont(.0230)], TM + .00044, M['antena'], 0, .0105, 8)
    cortes('antena', linea, [caja('c', .10, .0085, .2, M['antena'], (s * W / 2, y, 0)) for s in (-1, 1) for y in (H / 2 - .205, -H / 2 + .205)] + [caja('c', .0085, .10, .2, M['antena'], (s * .205, y, 0)) for s, y in ((1, H / 2),)] + [caja('c', .0085, .10, .2, M['antena'], (-.252, -H / 2, 0))], M['antena'], m)
    pastilla('accion', .066, W / 2, .455, 1, M, m); pastilla('mas', .128, W / 2, .290, 1, M, m); pastilla('menos', .128, W / 2, .128, 1, M, m); pastilla('encender', .205, -W / 2, .215, -1, M, m)
    abajo = lambda o, x, z=0: setattr(o, 'matrix_local', Matrix.Translation((x, -H / 2, z)) @ Euler((math.pi / 2, 0, 0)).to_matrix().to_4x4())
    abajo(placa('usb', [rect_redondo(.0900, .0320, .0158, 12)], .0006, M['negro'], 0, .0001, 1, m), 0); abajo(placa('usb_aro', [rect_redondo(.0940, .0360, .0178, 12), rect_redondo(.0900, .0320, .0158, 12)], .0008, M['pulido'], 0, .0002, 1, m), 0); abajo(placa('lengua', [rect_redondo(.0640, .0072, .003, 4)], .0010, M['ferrita'], 0, .0002, 1, m), 0)
    for s in (-1, 1):
        for i in range(5): cilindro('alt', .0082, .0008, M['negro'], (s * (.112 + i * .0268), -H / 2, 0), 28, 0, m, (math.pi / 2, 0, 0))
        cilindro('tornillo', .0085, .0010, M['pulido'], (s * .074, -H / 2, 0), 28, 0, m, (math.pi / 2, 0, 0)); cilindro('cruz', .0042, .0012, M['negro'], (s * .074, -H / 2, 0), 5, 0, m, (math.pi / 2, 0, 0))

    # Espalda de vidrio mate; la isla de las cámaras nace del mismo vidrio con una curva suave
    v = G['espalda']; placa('espalda', [cont(.0088)] + hoyos, .0075, M['vidrio'], Z_VIDRIO - .00375, .0034, 5, v)
    fil = [(.0110 * (1 - math.sin(q)), .0085 * (1 - math.cos(q))) for q in [math.pi / 2 * i / 9 for i in range(10)]]; capas('filete', [(hx(d), Z_VIDRIO + z - .00004) for d, z in fil], M['isla'], v)
    placa('isla', [hx(0)] + hoyos, ALZA + .004, M['isla'], Z_VIDRIO + ALZA / 2 - .002, .0050, 7, v)
    placa('emblema', [hexagono(.0350, .008, 6, 30, 0, -.02), hexagono(.0262, .006, 6, 30, 0, -.02)], .0008, M['pulido'], Z_VIDRIO + .0001, .0002, 1, v)
    zi = Z_VIDRIO + ALZA; fx, fy = CX + .118 * math.cos(math.radians(30)), CY + .118 * math.sin(math.radians(30)); torno('faro', [(.0165, -.002), (.0200, -.002), (.0200, .0012), (.0192, .0018), (.0172, .0018), (.0165, .0012)], M['pulido'], 64, (fx, fy, zi), v, True); cilindro('flash', .0166, .0010, M['luzflash'], (fx, fy, zi + .0006), 48, 0, v)
    cilindro('micro', .0045, .0010, M['negro'], (CX + .120 * math.cos(math.radians(150)), CY + .120 * math.sin(math.radians(150)), zi), 32, 0, v)

    # Cámaras: los tres lentes en su propio soporte
    c = G['camaras']; placa('soporte', [hexagono(R_ISLA - .022, R_ESQ - .022, 8, 30, CX, CY)], .010, M['negro'], T / 2 - .016, .002, 2, c)
    for x, y in LENTES: lente(M, c, x, y, zi); cilindro('barril', .0585, .036, M['negro'], (x, y, zi - .040), 72, .002, c); caja('modulo', .132, .132, .034, M['grafito'], (x, y, T / 2 - .034), .012, 3, c)

    # Carga magnética: aro de imanes y bobina de cobre
    b = G['bobina']; BY = -.17; placa('lamina', [rect_redondo(.600, .700, .06, 8, 0, BY)], .0026, M['grafito'], .0245, .0008, 1, b)
    for i in range(18):
        if i in (13, 14): continue
        a0, a1 = 20 * i + 1.4, 20 * i + 18.6; p = [(.258 * math.cos(math.radians(a)), BY + .258 * math.sin(math.radians(a))) for a in np.linspace(a0, a1, 10)] + [(.222 * math.cos(math.radians(a)), BY + .222 * math.sin(math.radians(a))) for a in np.linspace(a1, a0, 10)]
        placa('iman', [p], .0062, M['acero'], .0288, .0014, 2, b)
    esp = [((.070 + .0085 * a / (2 * math.pi)) * math.cos(a), BY + (.070 + .0085 * a / (2 * math.pi)) * math.sin(a), .0282) for a in np.linspace(0, 2 * math.pi * 15, 15 * 40)]
    t_ = bpy.data.curves.new('bob', 'CURVE'); t_.dimensions = '3D'; t_.bevel_depth = .0037; t_.bevel_resolution = 2; s = t_.splines.new('POLY'); s.points.add(len(esp) - 1); [setattr(q, 'co', (*p, 1)) for q, p in zip(s.points, esp)]; o = bpy.data.objects.new('bob', t_); bpy.context.collection.objects.link(o); o.parent = b; t_.materials.append(M['cobre'])

    # Interior: batería, placa con sus blindajes, vibración, altavoz y cintas
    n = G['interior']; zf = -.016; L = 'letras/inter-600.ttf'
    placa('bateria', [rect_redondo(.392, .820, .022, 5, -.128, -.120)], .036, M['bateria'], zf + .020, .006, 4, n); texto('Cuarzo', L, .062, M['blanco'], (-.128, .110, zf + .0383), (0, 0, 0), .0002, n); texto('5,200 mAh', L, .034, M['ferrita'], (-.128, .034, zf + .0383), (0, 0, 0), .0002, n); texto('Li-ion  3.87 V', L, .026, M['ferrita'], (-.128, -.440, zf + .0383), (0, 0, 0), .0002, n)
    for y in (-.520, .284): placa('ceja', [rect_redondo(.18, .020, .006, 4, -.128, y)], .012, M['grafito'], zf + .016, .002, 2, n)
    placa('placa', [rect_redondo(.232, 1.150, .020, 5, .204, .115)], .007, M['pcb'], zf + .010, .001, 1, n)
    random.seed(9)
    for x, y, sx, sy in ((.204, .560, .188, .150), (.204, .375, .188, .180), (.204, .150, .188, .220), (.160, -.040, .100, .110), (.262, -.040, .072, .110), (.204, -.190, .188, .140), (.204, -.345, .188, .120)): placa('blindaje', [rect_redondo(sx, sy, .012, 4, x, y)], .013, M['acero'], zf + .020, .0035, 3, n)
    placa('chip', [rect_redondo(.128, .128, .008, 4, .204, .150)], .003, M['laca'], zf + .0278, .0006, 1, n); texto('CZ1', L, .040, M['acero'], (.204, .150, zf + .0294), (0, 0, 0), .0002, n)
    for _ in range(170):
        x, y = random.uniform(.100, .308), random.uniform(-.440, .670); caja('s', *random.choice(((.010, .006), (.006, .010), (.007, .004))), .004, random.choice((M['oro'], M['ferrita'], M['ferrita'])), (x, y, zf + .0150), 0, 1, n)
    for x, y in ((.308, .660), (.100, .660), (.308, .262), (.308, -.435), (.100, -.435), (.100, .262)): cilindro('perno', .0095, .010, M['oro'], (x, y, zf + .019), 24, .001, n)
    placa('motor', [rect_redondo(.250, .088, .014, 5, -.186, -.640)], .034, M['acero'], zf + .019, .004, 3, n); placa('bocina', [rect_redondo(.220, .110, .018, 5, .212, -.628)], .032, M['negro'], zf + .018, .005, 3, n); placa('puerto', [rect_redondo(.110, .085, .008, 4, .010, -.655)], .028, M['acero'], zf + .016, .003, 2, n)
    for pts, r in (([(.066, -.060, zf + .026), (.092, -.050, zf + .036), (.120, -.056, zf + .026)], .008), ([(-.030, -.600, zf + .020), (.010, -.570, zf + .032), (.070, -.520, zf + .026), (.150, -.440, zf + .020)], .007)): tubo('cinta', pts, r, M['flex'], n)

    # Pantalla
    p = G['pantalla']; placa('cristal', [cont(.0088)], .0075, M['frente'], -Z_VIDRIO + .00375, .0034, 5, p); DW, DH = W - .0450, H - .0450
    q = placa('oled', [rect_redondo(DW, DH, RE - .0200, 24, exp=EXP)], .0004, M['pantalla'], -Z_VIDRIO - .0001, .0001, 1, p); G['oled'] = q; G['dw'], G['dh'] = DW, DH
    cilindro('selfie', .0170, .0006, M['negro'], (0, H / 2 - .066, -Z_VIDRIO - .0004), 48, 0, p); placa('panel', [cont(.030)], .004, M['acero'], -T / 2 + .010, .001, 1, p)
    pinta(G, 'amatista'); return G

def abrir(G, e):
    for k, z in (('camaras', 1.06), ('espalda', .80), ('bobina', .36), ('interior', 0), ('marco', -.24), ('pantalla', -.58)): G[k].location.z = z * e

def estudio():
    """El entorno y dos ventanas cercanas que giran con la cámara: dan el degradado suave del vidrio mate."""
    E = {'mundo': mundo(bpy.context.scene), 'rig': vacio('rig')}
    for n, w, h, f, de, a in (('clave', 1.1, 1.2, 9.5, (1.15, -1.20, 1.30), (0, -.10, .35)), ('relleno', .8, 2.4, 2.4, (1.9, 1.9, .3), (0, .1, 0))):
        o = panel(n, w, h, f, (1, .99, .985), .5, .5, True); mira(o, de, a, frente='Z'); o.parent = E['rig']; E[n] = o; o['f'] = f
    return E

def gira(E, az):
    E['mundo'].inputs['Rotation'].default_value = (0, 0, -math.radians(az)); E['rig'].rotation_euler.z = math.radians(az)

N = 480; ANCHO, ALTO, MUESTRAS = 1600, 1000, 48
def cuadro(G, E, C, i, n=N):
    t = i / (n - 1); ab = tr(t, .185, .43) * (1 - tr(t, .50, .73))
    az, el, di = ruta(t, [(0, (-128, 6, 3.45)), (.19, (-79, 9, 3.45)), (.41, (-49, 14, 4.65)), (.51, (-39, 13, 4.65)), (.72, (-2, 1.5, 3.5)), (.79, (9, 1, 3.5)), (1, (90, 0, 3.45))])
    c = G['raiz'].matrix_world @ Vector((0, 0, .21 * ab)); C.data.sensor_fit = 'VERTICAL'; C.data.sensor_height = 36; mira(C, desde(az, el, di, c), c); abrir(G, ab)
    gira(E, az)
    k = .30 * tr(t, .58, .71) * (1 - tr(t, .82, .93)); bpy.context.scene.world.node_tree.nodes['extra'].inputs[1].default_value = (k, k, k * 1.02)
    bpy.context.scene.render.film_transparent = True
