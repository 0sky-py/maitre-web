"""Acomoda un MP4 de película para que se pueda usar desde que empieza a bajar. No cambia la imagen ni la calidad.

    python3 herramientas/ordena.py public/max/nombre/g.mp4

Primero van los cuadros completos, repartidos por toda la película (el primero, el último, los de en medio y así), y después
los demás. Con los primeros y el mapa de movimiento, la página ya arma cualquier momento aunque falte lo demás."""
import sys, struct

def cajas(b, ini, fin):
    r = []
    while ini + 8 <= fin:
        t, n = struct.unpack('>I4s', b[ini:ini + 8]); cab = 8
        if t == 1: t = struct.unpack('>Q', b[ini + 8:ini + 16])[0]; cab = 16
        r.append((n.decode('latin1'), ini + cab, ini + t)); ini += t
    return r
def dentro(b, caja, *ruta):
    for n in ruta: caja = next(c for c in cajas(b, caja[1], caja[2]) if c[0] == n)
    return caja
def arma(nombre, contenido): return struct.pack('>I4s', len(contenido) + 8, nombre.encode('latin1')) + contenido

def orden(claves, total):
    """Los cuadros completos de lo más separado a lo más junto, y luego los demás, grupo por grupo."""
    n = len(claves); v = list(dict.fromkeys([0, n - 1] + [i for paso in (32, 16, 8, 4, 2, 1) for i in range(0, n, paso)])); fines = claves[1:] + [total]
    return [claves[i] for i in v] + [q for a, z in zip(claves, fines) for q in range(a + 1, z)]

def acomoda(ruta):
    b = open(ruta, 'rb').read(); arriba = cajas(b, 0, len(b)); moov = next(c for c in arriba if c[0] == 'moov'); stbl = dentro(b, moov, 'trak', 'mdia', 'minf', 'stbl'); T = {c[0]: b[c[1]:c[2]] for c in cajas(b, stbl[1], stbl[2])}
    fijo, total = struct.unpack('>II', T['stsz'][4:12]); tam = [fijo] * total if fijo else list(struct.unpack(f'>{total}I', T['stsz'][12:12 + 4 * total])); lugares = struct.unpack(f'>{struct.unpack(">I", T["stco"][4:8])[0]}I', T['stco'][8:])
    pasos = [struct.unpack('>III', T['stsc'][8 + 12 * i:20 + 12 * i]) for i in range(struct.unpack('>I', T['stsc'][4:8])[0])]; ini = []
    for c, p in enumerate(lugares):
        for _ in range([s for desde, s, _ in pasos if c + 1 >= desde][-1]):
            if len(ini) < total: ini.append(p); p += tam[len(ini) - 1]
    claves = [q - 1 for q in struct.unpack(f'>{struct.unpack(">I", T["stss"][4:8])[0]}I', T['stss'][8:])]; va = orden(claves, total); assert sorted(va) == list(range(total))
    # Cada cuadro queda en su propio trozo: así la tabla del MP4 dice dónde está cada uno, aunque no vayan seguidos.
    def indice(lug):
        nuevas = {**T, 'stsc': struct.pack('>IIIII', 0, 1, 1, 1, 1), 'stco': struct.pack(f'>II{total}I', 0, total, *lug)}
        def copia(caja, ruta):
            if not ruta: return b''.join(arma(n, nuevas[n]) for n, _, _ in cajas(b, caja[1], caja[2]))
            return b''.join(arma(c[0], copia(c, ruta[1:]) if c[0] == ruta[0] else b[c[1]:c[2]]) for c in cajas(b, caja[1], caja[2]))
        return arma('moov', copia(moov, ['trak', 'mdia', 'minf', 'stbl']))
    ftyp = next(c for c in arriba if c[0] == 'ftyp'); cabeza = arma('ftyp', b[ftyp[1]:ftyp[2]]); p = len(cabeza) + len(indice([0] * total)) + 8; lug = [0] * total
    for q in va: lug[q] = p; p += tam[q]
    sale = cabeza + indice(lug) + arma('mdat', b''.join(b[ini[q]:ini[q] + tam[q]] for q in va)); open(ruta, 'wb').write(sale)
    print(ruta, total, 'cuadros; se puede usar completa desde los', round(sum(tam[q] for q in claves[::2]) / 1e6, 2), 'MB de', round(len(sale) / 1e6, 2))

if __name__ == '__main__':
    for r in sys.argv[1:]: acomoda(r)
