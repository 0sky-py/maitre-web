"""Abre las páginas en Safari dentro de un iPhone simulado y revisa que la película se abra, se mueva y no haya errores.
Corre en las Mac de GitHub (ver .github/workflows/iphone.yml) o en cualquier Mac con Xcode: python3 herramientas/iphone/prueba.py dist
Con --fotos, además imprime cada captura en el registro, en texto (base64), para poder verla sin bajar nada."""
import sys, os, json, subprocess, threading, time, base64, http.server, urllib.parse
aqui = os.path.dirname(os.path.abspath(__file__)); raiz = os.path.abspath(sys.argv[1]); fotos = '--fotos' in sys.argv; PUERTO = 8765
PAGINAS = [('demos/seda.html', 'root'), ('demos/lona.html', 'root'), ('demos/lino.html', 'root'), ('index.html', 'caso'), ('demos/volcan.html', 'diseno'), ('index.html', 'pagos'), ('index.html', 'precios'), ('index.html', 'max'), ('demos/cuarzo.html', 'diseno'), ('index.html', 'inicio')]
if os.environ.get('PAGINAS', '').strip(): PAGINAS = [tuple(p.split('#', 1)) for p in os.environ['PAGINAS'].split()]
corre = lambda *a, **k: subprocess.run(a, check=k.pop('check', True), capture_output=True, text=True, **k)
llego = threading.Event(); datos = {}; aparato = None; os.makedirs('fotos-iphone', exist_ok=True)

class Sitio(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=raiz, **k)
    def log_message(self, *a): pass
    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        if 'prueba' in urllib.parse.parse_qs(u.query) and u.path.endswith('.html'):
            t = open(raiz + u.path, encoding='utf-8').read().replace('<head>', '<head><script>' + open(aqui + '/prueba.js', encoding='utf-8').read() + '</script>', 1).encode()
            self.send_response(200); self.send_header('content-type', 'text/html; charset=utf-8'); self.send_header('content-length', str(len(t))); self.end_headers(); self.wfile.write(t)
        else: super().do_GET()
    def do_POST(self):
        t = self.rfile.read(int(self.headers.get('content-length') or 0)); u = urllib.parse.urlparse(self.path)
        n = datos.get('_', ''); datos.clear(); datos.update(json.loads(t), _=n)
        if u.path == '/foto': captura(n + u.query)
        else: llego.set()
        self.send_response(204); self.end_headers()

def captura(nombre):
    n = f'fotos-iphone/{nombre}.png'; corre('xcrun', 'simctl', 'io', aparato, 'screenshot', n, check=False)
    if fotos and os.path.exists(n):
        corre('sips', '-Z', '760', '-s', 'format', 'jpeg', '-s', 'formatOptions', '45', n, '--out', n[:-3] + 'jpg', check=False); b = base64.b64encode(open(n[:-3] + 'jpg', 'rb').read()).decode(); print('FOTO', n[13:-4], len(b))
        for i in range(0, len(b), 3000): print('F>', b[i:i + 3000])
        sys.stdout.flush()

if __name__ == '__main__':
    lista = json.loads(corre('xcrun', 'simctl', 'list', 'devices', 'available', '-j').stdout)['devices']
    disponibles = [(tuple(map(int, k.rsplit('iOS-', 1)[1].split('-'))), d) for k, v in lista.items() if 'iOS-' in k for d in v if d['name'].startswith('iPhone')]
    version = max(v for v, _ in disponibles); modelos = [d for v, d in disponibles if v == version]; d = next((d for d in modelos if 'Pro' in d['name'] and 'Max' not in d['name']), modelos[0]); aparato = d['udid']
    print('iPhone simulado:', d['name'], 'iOS', '.'.join(map(str, version)), flush=True)
    corre('xcrun', 'simctl', 'boot', aparato, check=False); corre('xcrun', 'simctl', 'bootstatus', aparato, '-b', timeout=600)
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PUERTO), Sitio).serve_forever, daemon=True).start(); mal = 0
    for k, (pagina, seccion) in enumerate(PAGINAS):
        llego.clear(); datos.clear(); datos['_'] = f'{k}-{pagina.split("/")[-1][:-5]}-'
        for _ in range(4):
            if corre('xcrun', 'simctl', 'openurl', aparato, f'http://localhost:{PUERTO}/{pagina}?prueba={seccion}', check=False).returncode == 0: break
            time.sleep(20)
        listo = llego.wait(200); r = dict(datos); r.pop('_', None)
        print(f'\n== {pagina} #{seccion}', '' if listo else 'NO TERMINÓ', flush=True)
        for q in r.pop('paradas', []): print('  ', json.dumps(q), flush=True)
        print('  ', json.dumps(r, ensure_ascii=False), flush=True)
        if not listo: captura(f'{k}-atorada')
        if not listo or r.get('errores') or r.get('desborde', 0) > 0 or (seccion in ('diseno', 'max') and not r.get('dibujos')): mal += 1
    print('\nPáginas con algo que revisar:', mal); sys.exit(1 if mal else 0)
