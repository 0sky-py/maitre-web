"""Volcán X: tarjeta de video original. Acostada, con los ventiladores hacia +Z y el lado del nombre hacia +Y."""
from base import *
import random
R_BOCA, R_ASPA, XS = .492, .468, (-1.06, 0, 1.06)
L, H = 3.36, 1.38   # largo y alto

def imagen(m, ruta, entrada='Base Color', coord='UV'):
    t = m.node_tree; b = t.nodes['Principled BSDF']; n = t.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(os.path.abspath(ruta)); n.interpolation = 'Cubic'
    t.links.new(n.outputs[0], b.inputs[entrada]); return n

def cepillado(m, escala=(2, 260, 2), fuerza_=.05, ejes='Object'):
    """Rayas finas de metal cepillado, como relieve y como cambio de aspereza."""
    t = m.node_tree; b = t.nodes['Principled BSDF']; tc = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = escala
    no = t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 6; no.inputs['Detail'].default_value = 5
    bu = t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = fuerza_; bu.inputs['Distance'].default_value = .01
    t.links.new(tc.outputs[ejes], mp.inputs[0]); t.links.new(mp.outputs[0], no.inputs[0]); t.links.new(no.outputs[0], bu.inputs['Height']); t.links.new(bu.outputs[0], b.inputs['Normal']); return m

def materiales():
    M = {}
    M['anod'] = cepillado(mat('anod', Base_Color=(.030, .030, .033), Metallic=.95, Roughness=.36), (1, 90, 1), .02)
    M['plast'] = mat('plast', Base_Color=(.0075, .0075, .0085), Roughness=.42, Specular_IOR_Level=.45)
    M['obs'] = mat('obs', Base_Color=(.0025, .0025, .003), Roughness=.035, IOR=1.52, Coat_Weight=.6, Coat_Roughness=.02)
    M['aspa'] = mat('aspa', Base_Color=(.0065, .0065, .0075), Roughness=.24, Specular_IOR_Level=.55)
    M['alu'] = mat('alu', Base_Color=(.62, .63, .66), Metallic=1, Roughness=.3)
    M['cobre'] = mat('cobre', Base_Color=(.86, .40, .20), Metallic=1, Roughness=.2)
    M['oro'] = mat('oro', Base_Color=(.92, .62, .26), Metallic=1, Roughness=.24)
    M['acero'] = cepillado(mat('acero', Base_Color=(.36, .36, .38), Metallic=1, Roughness=.32), (90, 1, 1), .03)
    M['negro'] = mat('negro', Base_Color=(.012, .012, .013), Roughness=.5)
    M['ferrita'] = mat('ferrita', Base_Color=(.045, .045, .05), Roughness=.38, Metallic=.4)
    M['estano'] = mat('estano', Base_Color=(.66, .66, .69), Metallic=1, Roughness=.26)
    M['pcb'] = mat('pcb', Roughness=.4, Coat_Weight=.35, Coat_Roughness=.18); imagen(M['pcb'], 'pcb.png')
    M['sustrato'] = mat('sustrato', Base_Color=(.010, .022, .018), Roughness=.34, Coat_Weight=.4)
    M['chip'] = mat('chip', Metallic=1, Roughness=.13); n = imagen(M['chip'], 'chip.png'); 
    M['memoria'] = mat('memoria', Base_Color=(.013, .013, .014), Roughness=.44)
    M['smd'] = mat('smd', Base_Color=(.16, .10, .06), Roughness=.4)
    M['brasa'] = bpy.data.materials.new('brasa'); M['brasa'].use_nodes = True; t = M['brasa'].node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); e = t.nodes.new('ShaderNodeEmission'); e.name = 'e'; e.inputs[0].default_value = (1, .205, .022, 1); e.inputs[1].default_value = 14; t.links.new(e.outputs[0], o.inputs[0])
    M['letra'] = bpy.data.materials.new('letra'); M['letra'].use_nodes = True; t = M['letra'].node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); e = t.nodes.new('ShaderNodeEmission'); e.name = 'e'; e.inputs[0].default_value = (1, .62, .40, 1); e.inputs[1].default_value = 2.2; t.links.new(e.outputs[0], o.inputs[0])
    return M

def aspas(M, padre, x, giro=1, n=11):
    """Un ventilador: aspas curvas unidas por un aro, y tapa de obsidiana al centro."""
    e = vacio('vent', padre); e.location = (x, 0, .105); nr, nc = 14, 10; rh = .165; v, f = [], []
    for k in range(n):
        th0 = 2 * math.pi * k / n; b0 = len(v)
        for i in range(nr + 1):
            u = i / nr; r = rh - .01 + (R_ASPA - .004 - rh + .01) * u
            avance = .72 * u ** 1.35; cuerda = (.60 * (1 - u) + .50 * u) * (1 - .10 * math.sin(math.pi * u)); alto = .150 * (1 - u) + .098 * u
            for j in range(nc + 1):
                w = j / nc; th = th0 + giro * (avance + (w - .5) * cuerda); z = (w - .5) * alto + .022 * (1 - (2 * w - 1) ** 2) - .012 * u
                v.append((r * math.cos(th), r * math.sin(th), z))
        for i in range(nr):
            for j in range(nc):
                a = b0 + i * (nc + 1) + j; q = (a, a + nc + 1, a + nc + 2, a + 1); f.append(q if giro > 0 else q[::-1])
    o = malla('aspas', v, f, M['aspa'], True, e); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .010; s.offset = 0
    torno('aro', [(R_ASPA - .007, -.058), (R_ASPA + .003, -.058), (R_ASPA + .005, .046), (R_ASPA - .002, .052), (R_ASPA - .007, .046)], M['aspa'], 128, padre=e, cerrado=True)
    torno('maza', [(0, .083), (.05, .0825), (.10, .079), (.135, .070), (.156, .054), (.166, .030), (.168, -.07), (0, -.07)], M['obs'], 96, padre=e)
    torno('filo', [(.1235, .0725), (.1285, .0725), (.1285, .0750), (.1235, .0750)], M['brasa'], 128, padre=e, cerrado=True)
    return e

def arco(cx, r, a0, a1, n): return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]

def lasca(M, padre, borde, cima, alto=.062, z=.190):
    """Una lasca de obsidiana: el borde queda al ras y la cima se levanta, con aristas vivas entre las caras."""
    v = [(x, y, z) for x, y in borde['p']] + [(cima[0], cima[1], z + alto)]; c = len(v) - 1; f = []; n = c
    caras = borde['c']  # índices donde cambia de cara
    for i in range(n): f.append((i, (i + 1) % n, c))
    o = malla('lasca', v, f, M['obs'], True, padre); me = o.data; bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    for e in bm.edges:
        a, b = sorted(x.index for x in e.verts); e.smooth = not (b == c and a in caras) and b == c
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if sum(q.normal.z for q in bm.faces) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free(); return o

def construir():
    M = materiales(); raiz = vacio('tarjeta'); G = {k: vacio(k, raiz) for k in ('cubierta', 'aspas', 'disipador', 'pcb', 'trasera')}; G['raiz'] = raiz; G['M'] = M
    q = G['cubierta']
    # Contorno con esquinas cortadas en diagonal.
    k = .17; cont = [(-L/2 + k, H/2), (L/2 - k, H/2), (L/2, H/2 - k), (L/2, -H/2 + k), (L/2 - k, -H/2), (-L/2 + k, -H/2), (-L/2, -H/2 + k), (-L/2, H/2 - k)][::-1]
    def dentro(d, kk=None):
        kk = kk or k - d * .41; return [(-L/2 + d + kk, H/2 - d), (L/2 - d - kk, H/2 - d), (L/2 - d, H/2 - d - kk), (L/2 - d, -H/2 + d + kk), (L/2 - d - kk, -H/2 + d), (-L/2 + d + kk, -H/2 + d), (-L/2 + d, -H/2 + d + kk), (-L/2 + d, H/2 - d - kk)][::-1]
    placa('tapa', [cont] + [circulo(R_BOCA, 128, x) for x in XS], .030, M['plast'], .175, .007, 3, q)
    placa('riel_a', [cont, dentro(.030)], .100, M['anod'], .108, .006, 3, q)
    placa('riel_b', [cont, dentro(.030)], .040, M['anod'], -.235, .006, 3, q)
    for x in XS:
        torno('boca', [(R_BOCA - .006, .192), (R_BOCA + .010, .197), (R_BOCA + .016, .191), (R_BOCA + .002, .180), (R_BOCA - .004, .06), (R_BOCA - .010, .06)], M['anod'], 160, (x, 0, 0), q, True)
        torno('halo', [(R_BOCA - .012, .064), (R_BOCA - .003, .064), (R_BOCA - .003, .076), (R_BOCA - .012, .076)], M['brasa'], 128, (x, 0, 0), q, True)
    # Travesaños en diagonal a los lados: dejan ver las aletas y la luz.
    for lado in (1, -1):
        for i, x in enumerate((-1.42, -.74, -.10, .54, 1.18)):
            incl = .20 if i % 2 == 0 else -.20
            y = lado * (H / 2 - .016); w = .11; v = []
            for dy in (-.014, .014):
                v += [(x - w - incl, y + dy, -.222), (x + w - incl, y + dy, -.222), (x + w * .7 + incl, y + dy, .066), (x - w * .7 + incl, y + dy, .066)]
            malla('trav', v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], M['anod'], False, q)
    for x in (-L/2 + .02, L/2 - .02): caja('cab', .03, H - 2 * k - .04, .30, M['plast'], (x, 0, -.09), .008, 2, q)
    # Lascas de obsidiana entre los ventiladores y en las esquinas.
    r = R_BOCA + .026; top = H / 2 - .034
    for xa, xb in ((XS[0], XS[1]), (XS[1], XS[2])):
        for s in (1, -1):
            A = arco(xa, r, 66, 6, 22); B = arco(xb, r, 174, 114, 22); p = [(xa + .30, top)] + A + B + [(xb - .30, top)]
            p = [(x, y * s) for x, y in p]; c = {0, 1, 23, 24, 46, 47}
            lasca(M, q, {'p': p, 'c': c}, ((xa + xb) / 2 + .03 * s, .455 * s), .060)
    for xa, sx in ((XS[0], -1), (XS[2], 1)):
        for s in (1, -1):
            A = arco(0, r, 72, 12, 24); fin = L / 2 - abs(xa) - .036; kk = k + .004
            p = [(.26, top)] + A + [(fin, .17), (fin, top - kk + .012), (fin - kk + .012, top)]; p = [(xa + x * sx, y * s) for x, y in p]
            lasca(M, q, {'p': p, 'c': {0, 1, 25, 26, 27, 28}}, (xa + .455 * sx, .475 * s), .056)
    texto('VOLCÁN X', 'letras/archivo-exp-800.ttf', .098, M['letra'], (0, H / 2 + .0005, .108), (math.pi / 2, 0, math.pi), .0008, q, esp=1.12)

    # Ventiladores
    G['vent'] = [aspas(M, G['aspas'], x, s) for x, s in zip(XS, (1, -1, 1))]

    # Disipador: aletas, tubos de cobre y base
    d = G['disipador']; v, f = [], []; paso = .0245; x = -L / 2 + .085; i = 0
    while x < L / 2 - .08:
        if not (.40 < x < .53):
            alto = .030 if i % 2 else .012; g = .0032; y1 = H / 2 - .055; bj = -.165; c = .05
            perf = [(-y1 + c, bj), (y1 - c, bj), (y1, bj + c), (y1, alto - c), (y1 - c, alto), (-y1 + c, alto), (-y1, alto - c), (-y1, bj + c)]; b = len(v)
            v += [(x - g, y, z) for y, z in perf] + [(x + g, y, z) for y, z in perf]; f.append(tuple(range(b + 7, b - 1, -1))); f.append(tuple(range(b + 8, b + 16)))
            for t in range(8): u = (t + 1) % 8; f.append((b + t, b + u, b + 8 + u, b + 8 + t))
        x += paso; i += 1
    malla('aletas', v, f, M['alu'], False, d); G['naletas'] = i
    ys = (-.46, -.30, -.14, .02, .18, .34, .50)
    for n, y in enumerate(ys):
        z = -.085 if n % 2 else -.045; xf = L / 2 - .06
        tubo('tubo', [(-xf, y - .02, z), (-1.0, y - .02, z), (0, y - .02, z), (1.0, y - .02, z), (xf, y - .02, z)], .027, M['cobre'], d)
    for s in (-1, 1):
        for y in ((-.46, -.30), (-.14, .02), (.18, .34)):
            xf = s * (L / 2 - .062); a, b = y[0] - .02, y[1] - .02
            tubo('codo', [(xf, a, -.045), (xf + s * .035, a + .05, -.055), (xf + s * .035, b - .05, -.075), (xf, b, -.085)], .027, M['cobre'], d)
    caja('base', .66, .62, .032, M['cobre'], (-.55, 0, -.182), .006, 2, d)

    # Placa
    p = G['pcb']; x0, x1 = -1.60, .50; o = placa('pcb', [rect_redondo(2.1, 1.2, .03, 5, -.55, 0)], .016, M['pcb'], -.258, .002, 1, p)
    uv = o.data.uv_layers.new(name='uv')
    for lz in o.data.loops:
        co = o.data.vertices[lz.vertex_index].co; uv.data[lz.index].uv = ((co.x - x0) / 2.1, (co.y + .6) / 1.2)
    zt = -.250; gx, gy = -.55, .02
    caja('sust', .56, .56, .014, M['sustrato'], (gx, gy, zt + .007), .003, 1, p)
    ch = malla('chip', [(gx - .150, gy - .139, zt + .0302), (gx + .150, gy - .139, zt + .0302), (gx + .150, gy + .139, zt + .0302), (gx - .150, gy + .139, zt + .0302)], [(0, 1, 2, 3)], M['chip'], False, p)
    u = ch.data.uv_layers.new(name='uv'); [setattr(u.data[n], 'uv', c) for n, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
    caja('chipb', .302, .280, .0158, M['acero'], (gx, gy, zt + .022), .0008, 1, p); G['chip'] = (gx, gy, zt + .03)
    random.seed(4)
    v, f = [], []
    def cajas(lst, m, bis=0):
        for (x, y, sx, sy, sz) in lst: caja('c', sx, sy, sz, m, (x, y, zt + sz / 2), bis, 1, p)
    cond = [(gx + math.cos(a) * r_, gy + math.sin(a) * r_) for a, r_ in ()]
    # Condensadores diminutos alrededor del chip, sobre el sustrato.
    b = [];
    for lado in range(4):
        for i in range(21):
            for fila in range(2):
                if fila and i % 7 == 3: continue
                t = -.215 + i * .0215; dd = .200 + fila * .030; x, y = ((t, dd), (t, -dd), (dd, t), (-dd, t))[lado]; b.append((gx + x, gy + y, .0085 if lado < 2 else .016, .016 if lado < 2 else .0085, .006))
    v, f = [], []
    for x, y, sx, sy, sz in b:
        n = len(v); z0 = zt + .014; v += [(x + a * sx / 2, y + c * sy / 2, z0 + e * sz) for e in (0, 1) for a, c in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; f += [(n, n+1, n+2, n+3)[::-1], (n+4, n+5, n+6, n+7), (n, n+1, n+5, n+4), (n+1, n+2, n+6, n+5), (n+2, n+3, n+7, n+6), (n+3, n, n+4, n+7)]
    malla('smd1', v, f, M['smd'], False, p)
    mem = [(gx - .405, gy + y) for y in (-.19, 0, .19)] + [(gx + .405, gy + y) for y in (-.19, 0, .19)] + [(gx + x, gy + .405) for x in (-.19, 0, .19)] + [(gx + x, gy - .405) for x in (-.19, 0, .19)]
    for n, (x, y) in enumerate(mem):
        lado = n < 6; caja('mem', .125 if lado else .150, .150 if lado else .125, .020, M['memoria'], (x, y, zt + .010), .002, 1, p)
        texto('VX 16', 'letras/archivo-exp-600.ttf', .024, M['estano'], (x, y, zt + .0203), (0, 0, math.pi), .0002, p)
    for xb in (-1.42, .22):
        for i in range(8):
            y = -.44 + i * .125; caja('bob', .098, .098, .056, M['ferrita'], (xb, y, zt + .028), .007, 2, p); caja('mos', .07, .085, .012, M['negro'], (xb + (.115 if xb < 0 else -.115), y, zt + .006), .001, 1, p)
        for i in range(7): cilindro('con', .026, .052, M['estano'], (xb + (-.093 if xb < 0 else .10), -.38 + i * .125, zt + .026), 32, .004, p)
    v, f = [], []
    for n_ in range(620):
        x, y = random.uniform(x0 + .06, x1 - .06), random.uniform(-.56, .56)
        if abs(x - gx) < .52 and abs(y - gy) < .52: continue
        if any(abs(x - xb) < .15 for xb in (-1.42, .22)): continue
        sx, sy = random.choice(((.014, .008), (.008, .014), (.022, .012), (.012, .022))); sz = .007; x, y = round(x / .02) * .02, round(y / .02) * .02; n = len(v)
        v += [(x + a * sx / 2, y + c * sy / 2, zt + e * sz) for e in (0, 1) for a, c in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; f += [(n+4, n+5, n+6, n+7), (n, n+1, n+5, n+4), (n+1, n+2, n+6, n+5), (n+2, n+3, n+7, n+6), (n+3, n, n+4, n+7)]
    o = malla('smd2', v, f, M['smd'], False, p); o.data.materials.append(M['ferrita']); o.data.materials.append(M['estano'])
    for n_, fc in enumerate(o.data.polygons): fc.material_index = (0, 1, 0, 1, 1, 2, 0)[(n_ // 5) % 7]
    placa('peine', [rect_redondo(.92, .15, .012, 3, -.78, -.655)], .015, M['pcb'], -.258, .001, 1, p)
    for i in range(40):
        if i in (9, 10): continue
        caja('dedo', .013, .095, .0012, M['oro'], (-1.215 + i * .0222, -.668, -.2499), 0, 1, p)
    caja('corr', .24, .10, .10, M['negro'], (.02, .555, zt + .05), .008, 2, p)
    for i in range(6):
        for j in range(2): caja('pin', .022, .004, .022, M['oro'], (-.075 + i * .038, .606, zt + .032 + j * .038), 0, 1, p)

    # Placa trasera, con ranuras inclinadas donde el aire atraviesa.
    a = G['trasera']; ran = []
    for i in range(17):
        x = .66 + i * .054; ran.append([(x - .10, -.50), (x - .076, -.50), (x + .124, .50), (x + .10, .50)] if x + .124 < L/2 - .07 and x - .10 > .52 else None)
    placa('tras', [cont] + [z for z in ran if z], .018, M['anod'], -.292, .004, 2, a)
    texto('VOLCÁN X', 'letras/archivo-exp-800.ttf', .24, M['obs'], (-.55, 0, -.3016), (math.pi, 0, math.pi), .0006, a, esp=1.06)
    # Soporte metálico con las salidas de video
    huecos = [rect_redondo(.155, .062, .012, 4, y, .06) for y in (-.42, -.20, .02)] + [rect_redondo(.155, .058, .012, 4, .25, .06)] + [rect_redondo(.09, .03, .012, 4, -.45 + i * .13, -.10) for i in range(7)]
    s = placa('sop', [rect_redondo(1.22, .40, .02, 5)] + huecos, .012, M['acero'], 0, .002, 2, a); s.rotation_euler = (math.pi / 2, 0, math.pi / 2); s.location = (-L / 2 - .008, 0, -.05)
    caja('sopf', .006, 1.16, .34, M['negro'], (-L / 2 + .03, 0, -.05), 0, 1, a)

    # Brasas: luz naranja escondida entre las aletas y los ventiladores.
    G['luces'] = []
    for x in XS:
        for dx, dy, en in ((0, 0, 1.0), (.24, .16, .55), (-.24, -.16, .55), (-.16, .24, .4), (.16, -.24, .4)):
            l = bpy.data.lights.new('b', 'POINT'); l.shadow_soft_size = .05; l.color = (1, .17, .022); ob = bpy.data.objects.new('b', l); bpy.context.collection.objects.link(ob); ob.parent = d; ob.location = (x + dx, dy, .085); ob['e'] = en * 1.7; ob.visible_camera = False; G['luces'].append(ob)
    for y in (-.40, .40):
        for x in (-1.25, -.42, .42, 1.25):
            l = bpy.data.lights.new('b', 'POINT'); l.shadow_soft_size = .06; l.color = (1, .15, .018); ob = bpy.data.objects.new('b', l); bpy.context.collection.objects.link(ob); ob.parent = d; ob.location = (x, y, -.19); ob['e'] = 2.6; ob.visible_camera = False; G['luces'].append(ob)
    G['discos'] = []
    for x in XS:
        l = bpy.data.lights.new('d', 'AREA'); l.shape = 'DISK'; l.size = .90; l.color = (1, .18, .025); ob = bpy.data.objects.new('d', l); bpy.context.collection.objects.link(ob); ob.parent = d; ob.location = (x, 0, .046); ob.visible_camera = False; G["discos"].append(ob)
    return G

def estudio():
    """Luces de estudio que giran junto con la cámara. Están pensadas para una cámara del lado +Y."""
    E = {'rig': vacio('rig')}
    def p(n, w, h, f, col, bx, by, desde_, hacia=(0, 0, 0)):
        E[n] = mira(panel(n, w, h, f, col, bx, by), desde_, hacia, frente='Z'); E[n].parent = E['rig']; E[n]['f'] = f
    p('techo', 5.4, 2.6, 1.5, (1, .97, .94), .5, .5, (.4, -1.5, 4.1))
    p('filo', 6.4, .60, 10, (.88, .94, 1), .22, .5, (0, -3.7, 1.25), (0, 0, .1))
    p('bajo', 6.0, .50, 5, (.90, .95, 1), .25, .5, (0, -3.3, -1.0), (0, 0, -.6))
    p('izq', .7, 3.6, 7, (1, .96, .92), .5, .25, (3.9, .9, .9))
    p('der', .55, 3.6, 7, (.92, .96, 1), .5, .25, (-3.8, .3, .7))
    p('frente', 4.6, .42, 2.6, (1, .98, .96), .3, .5, (0, 3.6, .35), (0, 0, -.1))
    p('medio', 3.2, 1.1, 2.0, (1, .97, .94), .5, .5, (1.6, 3.6, 2.2), (0, 0, -.7))
    p('espejo', 2.3, 2.3, 2.6, (1, .95, .90), .5, .5, (-.5, -2.75, 2.05), (-.5, 0, -.96))
    p('calor', .5, 2.2, 9, (1, .22, .035), .5, .4, (2.6, -.6, -.55), (-.4, 0, -.96))
    E['barrido'] = panel('barrido', .42, 5.0, 0, (1, .98, .96), .5, .2); E['barrido'].parent = E['rig']
    return E

def luces(E, **k):
    for n, v in k.items(): fuerza(E[n], E[n]['f'] * v)

def brasas(G, v, abierta=0):
    G['M']['brasa'].node_tree.nodes['e'].inputs[1].default_value = 15 * v; G['M']['letra'].node_tree.nodes['e'].inputs[1].default_value = .22 + 2.4 * v
    k = tr(abierta, 0, .30)
    for l in G['luces']: l.data.energy = l['e'] * v * (.30 + .45 * k)
    for l in G['discos']: l.data.energy = 9.5 * v * (1 - k)

def abrir(G, e, fuera=0):
    """Separa las capas. e va de 0 (armada) a 1 (abierta); fuera aparta lo que tapa la placa."""
    G['cubierta'].location.z = 1.78 * e + 3.6 * fuera; G['aspas'].location.z = 1.02 * e + 3.4 * fuera; G['disipador'].location.z = .14 * e + 3.0 * fuera
    G['pcb'].location.z = -.72 * e; G['trasera'].location.z = -1.32 * e

N = 120
ANCHO, ALTO, MUESTRAS = 1600, 1000, 40
def cuadro(G, E, C, i, n=N):
    t = i / (n - 1)
    ab = tr(t, .37, .60); fu = tr(t, .70, .90); br = tr(t, .085, .24)
    az, el, di, cx, cy, cz = ruta(t, [
        (0,    (74, 80, 7.7, 0, 0, 0)),
        (.20,  (64, 68, 7.3, 0, 0, 0)),
        (.38,  (52, 31, 7.2, 0, 0, 0)),
        (.60,  (40, 21, 10.2, 0, 0, .16)),
        (.71,  (34, 20, 10.2, 0, 0, .10)),
        (.88,  (58, 40, 3.1, -.50, 0, -.92)),
        (1.0,  (72, 47, 1.75, -.55, .02, -.96)),
    ])
    C.data.sensor_fit = 'VERTICAL'; C.data.sensor_height = 36
    mira(C, desde(az, el, di, (cx, cy, cz)), (cx, cy, cz)); E['rig'].rotation_euler.z = math.radians(az - 90)
    abrir(G, ab, fu); brasas(G, br, ab)
    g = math.radians(1180) * t
    for v, s in zip(G['vent'], (1, -1, 1)): v.rotation_euler.z = -s * g
    alto = (el - 20) / 60; cerca = tr(t, .74, .94)
    enc = 1.3 * (.52 + .48 * tr(t, .06, .30))
    luces(E, techo=(.55 + .9 * alto) * enc * (1 + 1.6 * cerca), filo=(.75 + .25 * ab) * enc, bajo=(.15 + .85 * ab), izq=enc * (1 - .3 * cerca), der=enc, frente=(1 - alto) * enc, medio=.25 + 1.2 * ab - .5 * cerca, espejo=tr(t, .80, .95), calor=.9 * tr(t, .84, 1))
    b = tr(t, 0, .26); mira(E['barrido'], (4.6 - 9.2 * b, -.9, 3.0), (0, 0, 0), frente='Z'); fuerza(E['barrido'], 20 * math.sin(math.pi * min(max(b, 0), 1)))
    C.data.dof.use_dof = cerca > .02
    if cerca > .02:
        C.data.dof.focus_distance = di; C.data.dof.aperture_fstop = 5.6 - 3.2 * cerca
