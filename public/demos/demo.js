// Funciones compartidas por los demos y plantillas: avisos, vista del mensaje de WhatsApp,
// fotos y el motor que arma cada página con los datos de un "sitio" (nombre, colores, menú, horario...).
{
  const root = document.documentElement;
  if (location.hash.startsWith('#vista')) root.classList.add('vista');
  if (location.hash.startsWith('#vista-editor')) root.classList.add('editor-espera');

  const toast = document.createElement('div');
  toast.className = 'sv-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  let timer;

  const sheet = document.createElement('dialog');
  sheet.className = 'sv-sheet';
  sheet.innerHTML = '<header>Así le llega al restaurante por WhatsApp</header>' +
    '<div class="msg"></div>' +
    '<p class="nota">En la página real, este botón abre WhatsApp con el mensaje listo para enviar.</p>' +
    '<div class="acts"><button type="button" data-copy>Copiar mensaje</button><a class="main" data-abrir target="_blank" rel="noopener" hidden>Abrir WhatsApp</a><button type="button" class="main" data-close>Listo</button></div>';
  document.body.appendChild(sheet);
  const msgBox = sheet.querySelector('.msg');
  sheet.querySelector('[data-close]').addEventListener('click', () => sheet.close());
  sheet.querySelector('[data-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(msgBox.textContent); Demo.toast('Mensaje copiado.'); }
    catch (e) { Demo.toast('No se pudo copiar. Selecciona el texto y cópialo.'); }
  });

  const ESC = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
  const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  window.Demo = {
    sitio: null,
    custom: false,
    toast(text) {
      toast.textContent = text;
      toast.classList.add('on');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('on'), 3200);
    },
    whatsapp(text) {
      msgBox.textContent = text;
      const num = Demo.custom && Demo.sitio?.whatsapp;
      const abrir = sheet.querySelector('[data-abrir]');
      abrir.hidden = !num;
      if (num) abrir.href = Demo.waHref(num, text);
      sheet.querySelector('.nota').textContent = num
        ? 'Así le llega el mensaje al WhatsApp del restaurante. Puedes probarlo:'
        : 'En la página real, este botón abre WhatsApp con el mensaje listo para enviar.';
      sheet.querySelector('[data-close]').textContent = num ? 'Cerrar' : 'Listo';
      if (typeof sheet.showModal === 'function') sheet.showModal();
      else { sheet.setAttribute('open', ''); }
    },
    money(n) { n = Number(n); return 'Q' + (Number.isInteger(n) ? n.toLocaleString('es-GT') : n.toLocaleString('es-GT', {minimumFractionDigits: 2, maximumFractionDigits: 2})); },
    esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ESC[c]); },
    // Fotos: 'u:id' de Unsplash o 'p:id' de Pexels (recortadas por su CDN a la medida exacta),
    // o una foto subida por el restaurante (data:image/...).
    pic(id, w, h) {
      if (!id) return '';
      if (/^data:image\/(jpeg|png|webp);base64,/.test(id)) return id;
      const m = /^([up]):([\w-]{3,80})$/.exec(id);
      if (!m) return '';
      return m[1] === 'p'
        ? `https://images.pexels.com/photos/${m[2]}/pexels-photo-${m[2]}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`
        : `https://images.unsplash.com/photo-${m[2]}?auto=format&fit=crop&w=${w}&h=${h}&q=70`;
    },
    // Mueve la barra de categorías (solo de lado) para que la categoría marcada se vea.
    keepVisible(nav, a) {
      if (!nav || !a) return;
      const left = a.offsetLeft - 16;
      if (left < nav.scrollLeft || a.offsetLeft + a.offsetWidth > nav.scrollLeft + nav.clientWidth)
        nav.scrollTo({left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    },
    // Las fotos llevan ph-only: en la vista de ilustración se ocultan y queda el texto.
    img(id, w, h, alt = '', cls = '') {
      const src = Demo.pic(id, w, h);
      if (!src) return '';
      const set = src.startsWith('data:') ? '' : ` srcset="${src} 1x, ${Demo.pic(id, w * 2, h * 2)} 2x"`;
      return `<img class="ph-only ${cls}" src="${src}"${set} width="${w}" height="${h}" alt="${Demo.esc(alt)}" loading="lazy" decoding="async">`;
    },
    hora(t) { return String(t || '').replace(/^0(\d)/, '$1'); },
    // Lunes = 0 ... domingo = 6
    hoy() { return (new Date().getDay() + 6) % 7; },
    dia(i) { return DIAS[i]; },
    // Junta los días seguidos con el mismo horario: "Martes a jueves: 13:00 a 22:30".
    grupos(h) {
      const g = [];
      h.forEach((d, i) => {
        const k = d.c ? 'c' : d.a + '-' + d.z;
        const last = g[g.length - 1];
        if (last && last.k === k) last.fin = i; else g.push({k, ini: i, fin: i, d});
      });
      return g.map(x => ({
        ini: x.ini, fin: x.fin, cerrado: !!x.d.c,
        dias: x.ini === 0 && x.fin === 6 ? 'Todos los días'
          : x.ini === x.fin ? cap(DIAS[x.ini])
          : x.fin === x.ini + 1 ? `${cap(DIAS[x.ini])} y ${DIAS[x.fin]}`
          : `${cap(DIAS[x.ini])} a ${DIAS[x.fin]}`,
        horas: x.d.c ? 'Cerrado' : `${Demo.hora(x.d.a)} a ${Demo.hora(x.d.z)}`
      }));
    },
    waHref(num, text) { return `https://wa.me/${num}` + (text ? `?text=${encodeURIComponent(text)}` : ''); },
    redes(s) {
      const r = [];
      if (s.instagram) r.push({nombre: 'Instagram', href: `https://www.instagram.com/${s.instagram}/`});
      if (s.facebook) r.push({nombre: 'Facebook', href: /^https:/.test(s.facebook) ? s.facebook : `https://www.facebook.com/${s.facebook}`});
      return r;
    },
    // Botón que en el demo solo avisa y en una página armada abre el enlace de verdad.
    boton(texto, href, aviso, cls = 'btn') {
      return href
        ? `<a class="${cls}" href="${Demo.esc(href)}" target="_blank" rel="noopener">${Demo.esc(texto)}</a>`
        : `<a class="${cls}" href="#" data-demo-msg="${Demo.esc(aviso)}">${Demo.esc(texto)}</a>`;
    }
  };

  // ---- Datos de una página armada: todo lo que llega de afuera se limpia antes de usarse ----
  const str = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max) : '';
  const num = (v, max = 100000) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? Math.min(Math.round(n * 100) / 100, max) : 0; };
  const foto = v => typeof v === 'string' && (/^[up]:[\w-]{3,80}$/.test(v) || (v.length < 1500000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v))) ? v : '';
  const idv = (v, i, pre) => typeof v === 'string' && /^[a-z][a-z0-9-]{0,40}$/.test(v) ? v : `${pre}${i + 1}`;
  const hhmm = v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '';
  const https = v => { const s = str(v, 400); try { const u = new URL(s); return u.protocol === 'https:' ? u.href : ''; } catch (e) { return ''; } };
  const lista = (v, max) => Array.isArray(v) ? v.slice(0, max) : [];

  Demo.sanear = (s, P) => {
    const b = P.sitio;
    s = s && typeof s === 'object' ? s : {};
    const r = {v: 1, plantilla: P.id};
    r.paleta = P.paletas.some(p => p.id === s.paleta) ? s.paleta : P.paletas[0].id;
    r.nombre = str(s.nombre, 40) || b.nombre;
    r.eslogan = str(s.eslogan, 160) || b.eslogan;
    r.logo = foto(s.logo);
    r.portada = foto(s.portada);
    r.galeria = Array.isArray(s.galeria)
      ? lista(s.galeria, 8).map(g => ({foto: foto(g && g.foto), texto: str(g && g.texto, 140), alt: str(g && g.alt, 120)})).filter(g => g.foto)
      : b.galeria;
    let w = String(s.whatsapp || '').replace(/\D/g, '');
    if (w.length === 8) w = '502' + w;
    r.whatsapp = w.length >= 10 && w.length <= 15 ? w : '';
    r.direccion = str(s.direccion, 80);
    r.referencia = str(s.referencia, 160);
    if (!r.direccion) { r.direccion = b.direccion || ''; r.referencia = r.referencia || b.referencia || ''; }
    r.mapa = https(s.mapa);
    const h = lista(s.horario, 7);
    r.horario = h.length === 7 && h.every(d => d && (d.c || (hhmm(d.a) && hhmm(d.z))))
      ? h.map(d => d.c ? {c: true} : {a: d.a, z: d.z})
      : b.horario;
    const ig = str(s.instagram, 120).replace(/[?#].*$/, '').replace(/^@/, '').replace(/^https:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '');
    r.instagram = /^[A-Za-z0-9._]{1,30}$/.test(ig) ? ig : '';
    const fb = str(s.facebook, 160);
    r.facebook = /^https:\/\/(www\.|m\.)?facebook\.com\//.test(fb) ? https(fb) : (/^[A-Za-z0-9.]{3,60}$/.test(fb.replace(/^@/, '')) ? fb.replace(/^@/, '') : '');
    r.domicilio = s.domicilio === undefined ? b.domicilio !== false : !!s.domicilio;
    r.envio = s.envio === undefined ? (b.envio || 0) : num(s.envio, 1000);
    const usados = new Set();
    const unico = id => { let x = id, n = 2; while (usados.has(x)) x = `${id}-${n++}`; usados.add(x); return x; };
    r.menu = lista(s.menu, 30).map((c, ci) => { const cid = unico(idv(c && c.id, ci, 'cat')); return {
      id: cid,
      nombre: str(c && c.nombre, 40) || 'Sección',
      en: str(c && c.en, 40),
      nota: str(c && c.nota, 80),
      nota_en: str(c && c.nota_en, 80),
      extras: !!(c && c.extras),
      prefijo: str(c && c.prefijo, 16),
      items: lista(c && c.items, 80).map((i, ii) => ({
        id: unico(idv(i && i.id, ii, cid + '-')),
        nombre: str(i && i.nombre, 60) || 'Plato',
        en: str(i && i.en, 60),
        desc: str(i && i.desc, 200),
        desc_en: str(i && i.desc_en, 200),
        precio: num(i && i.precio),
        foto: foto(i && i.foto),
        etiqueta: str(i && i.etiqueta, 24),
        picante: !!(i && i.picante),
        destacado: !!(i && i.destacado),
        opciones: typeof (i && i.opciones) === 'string' && /^\w{1,20}$/.test(i.opciones) ? i.opciones : ''
      }))
    }; });
    if (!r.menu.length) r.menu = [{id: 'menu', nombre: 'Menú', items: []}];
    r.ingles = false;
    return r;
  };

  // Enlace de vista previa: la página viaja en el enlace, comprimida (z) o tal cual (j).
  Demo.decodificar = async (tipo, b64) => {
    if (b64.length > 400000) throw new Error('enlace muy largo');
    const pad = '='.repeat((4 - b64.length % 4) % 4);
    const bytes = Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/') + pad), c => c.charCodeAt(0));
    if (tipo === 'z') {
      const txt = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      return JSON.parse(txt);
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  };

  const LOCAL = 'maitre-sitios';
  const original = {title: document.title, bar: null, portada: null};

  // Partes comunes a todas las plantillas: colores, nombre, eslogan, logo, portada y la barra de arriba.
  const comun = (P, s, custom, origen) => {
    const pal = P.paletas.find(p => p.id === s.paleta) || P.paletas[0];
    Object.entries(pal.vars).forEach(([k, v]) => root.style.setProperty(k, v));
    document.title = custom ? s.nombre : original.title;
    // Los nombres largos usan una letra más chica en la portada.
    root.dataset.largo = s.nombre.length > 18 ? 'largo' : s.nombre.length > 10 ? 'medio' : '';
    document.querySelectorAll('[data-s="nombre"]').forEach(el => { el.textContent = s.nombre; });
    document.querySelectorAll('[data-s="eslogan"]').forEach(el => { el.textContent = s.eslogan; });
    document.querySelectorAll('img[data-s="logo"]').forEach(el => {
      el.hidden = !s.logo;
      if (s.logo) { el.src = s.logo; el.alt = 'Logo de ' + s.nombre; }
    });
    document.querySelectorAll('img[data-s="portada"]').forEach(el => {
      if (!original.portada) original.portada = {src: el.getAttribute('src'), srcset: el.getAttribute('srcset'), alt: el.alt};
      if (s.portada) {
        el.removeAttribute('srcset');
        el.src = Demo.pic(s.portada, 1600, 1000);
        el.alt = 'Foto de ' + s.nombre;
      } else {
        el.src = original.portada.src;
        if (original.portada.srcset) el.setAttribute('srcset', original.portada.srcset);
        el.alt = original.portada.alt;
      }
    });
    const bar = document.querySelector('.sv-bar');
    if (bar && custom) {
      if (original.bar === null) original.bar = bar.innerHTML;
      const editar = origen && origen.tipo === 'local'
        ? `<a href="../armar/?id=${encodeURIComponent(origen.id)}">Editar</a><a class="gold" href="../armar/?id=${encodeURIComponent(origen.id)}#enviar">Publicar</a>`
        : origen && origen.tipo === 'enlace'
          ? `<a class="gold" href="../armar/#c=${origen.c}">Abrir en el armador</a>`
          : '';
      bar.innerHTML = `<span>Vista previa de ${Demo.esc(s.nombre)}, hecha con Maître.</span>${editar}`;
      setMedia('foto', false);
    }
  };

  Demo.iniciar = (P, pintar) => {
    let origen = null;
    const aplicar = (s, custom) => {
      Demo.sitio = s;
      Demo.custom = custom;
      comun(P, s, custom, origen);
      pintar(s, custom);
    };
    addEventListener('message', e => {
      if (e.origin !== location.origin || !e.data || e.data.type !== 'maitre-sitio') return;
      root.classList.remove('editor-espera');
      aplicar(Demo.sanear(e.data.sitio, P), true);
    });
    if (root.classList.contains('editor-espera')) setTimeout(() => root.classList.remove('editor-espera'), 2500);
    try { if (window.parent !== window) window.parent.postMessage({type: 'maitre-lista', plantilla: P.id}, location.origin); } catch (e) {}

    const id = new URLSearchParams(location.search).get('sitio');
    if (id) {
      try {
        const g = JSON.parse(localStorage.getItem(LOCAL) || '{}')[id];
        if (g && g.sitio) { origen = {tipo: 'local', id}; aplicar(Demo.sanear(g.sitio, P), true); return; }
      } catch (e) {}
    }
    const m = location.hash.match(/[#&]c=([jz])([A-Za-z0-9_-]+)/);
    if (m) {
      Demo.decodificar(m[1], m[2])
        .then(obj => { origen = {tipo: 'enlace', c: m[1] + m[2]}; aplicar(Demo.sanear(obj, P), true); })
        .catch(() => { aplicar(P.sitio, false); Demo.toast('No se pudo abrir este enlace de vista previa.'); });
      return;
    }
    aplicar(P.sitio, false);
  };

  // Fotos o ilustración. Las fotos (de Pexels) son la opción por defecto;
  // si no cargan (por ejemplo, en una vista previa sin acceso a Pexels), se muestra la ilustración.
  const KEY = 'maitre-media';
  let blocked = false;
  const setMedia = (m, save) => {
    if (m === 'foto' && blocked) {
      if (save) Demo.toast('Las fotos de Pexels se ven cuando la página está publicada.');
      m = 'ilustracion';
    }
    root.dataset.media = m;
    if (save) { try { localStorage.setItem(KEY, m); } catch (e) {} }
    document.querySelectorAll('.sv-media button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
  };
  const bar = document.querySelector('.sv-bar');
  if (bar && document.querySelector('.ph-only')) {
    const g = document.createElement('div');
    g.className = 'sv-media';
    g.setAttribute('role', 'group');
    g.setAttribute('aria-label', 'Ver el demo con');
    g.innerHTML = '<button type="button" data-m="foto">Fotos</button><button type="button" data-m="ilustracion">Ilustración</button>';
    bar.insertBefore(g, bar.querySelector('a'));
    g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMedia(b.dataset.m, true); });
  }
  setMedia(root.dataset.media || 'foto', false);
  const probe = document.querySelector('img.ph-only, .ph-only img');
  if (probe) {
    const t = new Image();
    t.onerror = () => {
      blocked = true;
      if (root.dataset.media === 'foto') setMedia('ilustracion', false);
      try { if (window.parent !== window) window.parent.postMessage({ type: 'maitre-photos-blocked' }, '*'); } catch (e) {}
    };
    t.src = probe.currentSrc || probe.src;
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-demo-msg]');
    if (t) { e.preventDefault(); Demo.toast(t.dataset.demoMsg); }
  });
}
