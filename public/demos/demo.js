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
  sheet.innerHTML = '<header>Así llega al WhatsApp del restaurante</header>' +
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
  const NUBE = String(window.CONFIG?.supabaseUrl || '').replace(/\/+$/, '');
  const LLAVE = String(window.CONFIG?.supabaseKey || '');
  // Foto subida por un restaurante a su cuenta: s:<cuenta>/<página>/<archivo>
  const FOTO_NUBE = /^s:([0-9a-f-]{36}\/[0-9a-f-]{36}\/[\w-]{6,64}\.(?:jpg|png|webp))$/;
  const sinTildes = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const aMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

  window.Demo = {
    sitio: null,
    custom: false,
    publica: false,
    toast(text) {
      toast.textContent = text;
      toast.classList.add('on');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('on'), 3200);
    },
    whatsapp(text) {
      // En la página publicada el botón abre WhatsApp de una vez.
      if (Demo.publica && Demo.sitio?.whatsapp) {
        window.open(Demo.waHref(Demo.sitio.whatsapp, text), '_blank', 'noopener');
        return;
      }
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
      const n = FOTO_NUBE.exec(id);
      if (n) return NUBE ? `${NUBE}/storage/v1/object/public/fotos/${n[1]}` : '';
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
      const set = !/^[up]:/.test(id) ? '' : ` srcset="${src} 1x, ${Demo.pic(id, w * 2, h * 2)} 2x"`;
      return `<img class="ph-only ${cls}" src="${src}"${set} width="${w}" height="${h}" alt="${Demo.esc(alt)}" loading="lazy" decoding="async">`;
    },
    hora(t) { return String(t || '').replace(/^0(\d)/, '$1'); },
    // Día (lunes = 0 ... domingo = 6) y minuto actual en Guatemala, sin importar dónde esté el celular.
    ahora() {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {timeZone: 'America/Guatemala', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'})
        .formatToParts(new Date()).map(x => [x.type, x.value]));
      return {dia: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), min: Number(p.hour) * 60 + Number(p.minute)};
    },
    hoy() { return Demo.ahora().dia; },
    // "Abierto ahora, cierra a las 22:30" o "Cerrado, abre mañana a las 13:00".
    estado(h, {dia, min} = Demo.ahora()) {
      const alas = t => `a la${/^0?1:/.test(t) ? '' : 's'} ${Demo.hora(t)}`;
      const ayer = h[(dia + 6) % 7], hoy = h[dia];
      if (!ayer.c && aMin(ayer.z) <= aMin(ayer.a) && min < aMin(ayer.z)) return {abierto: true, hasta: ayer.z, texto: `Abierto ahora, cierra ${alas(ayer.z)}`};
      if (!hoy.c) {
        const a = aMin(hoy.a), z = aMin(hoy.z) <= a ? aMin(hoy.z) + 1440 : aMin(hoy.z);
        if (min >= a && min < z) return {abierto: true, hasta: hoy.z, texto: `Abierto ahora, cierra ${alas(hoy.z)}`};
        if (min < a) return {abierto: false, texto: `Cerrado, abre hoy ${alas(hoy.a)}`};
      }
      for (let k = 1; k <= 7; k++) {
        const d = h[(dia + k) % 7];
        if (!d.c) return {abierto: false, texto: `Cerrado, abre ${k === 1 ? 'mañana' : 'el ' + DIAS[(dia + k) % 7]} ${alas(d.a)}`};
      }
      return null;
    },
    pintarEstado(ingles = false) {
      const e = Demo.sitio && Demo.estado(Demo.sitio.horario);
      document.querySelectorAll('[data-estado]').forEach(el => {
        el.hidden = !e;
        if (!e) return;
        el.classList.toggle('abierto', e.abierto);
        el.textContent = !ingles ? e.texto : e.abierto ? `Open now until ${Demo.hora(e.hasta)}` : 'Closed now';
      });
    },
    // Buscador de platos: esconde lo que no coincide. Solo aparece en menús largos.
    buscador({input, caja, menu, item, seccion, nav, vacio}) {
      Demo.filtrar = () => {
        const items = [...menu.querySelectorAll(item)];
        caja.hidden = items.length < 12;
        const q = caja.hidden ? [] : sinTildes(input.value).split(/\s+/).filter(Boolean);
        let n = 0;
        items.forEach(el => { const t = sinTildes(el.textContent); const si = q.every(p => t.includes(p)); el.hidden = !si; if (si) n++; });
        menu.querySelectorAll(seccion).forEach(s => {
          s.hidden = !s.querySelector(`${item}:not([hidden])`);
          const a = nav.querySelector(`a[href="#${s.id}"]`); if (a) a.hidden = s.hidden;
        });
        vacio.hidden = n > 0 || !q.length;
      };
      input.addEventListener('input', () => Demo.filtrar());
      input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
    },
    filtrar() {},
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
  const foto = v => typeof v === 'string' && (/^[up]:[\w-]{3,80}$/.test(v) || FOTO_NUBE.test(v) || (v.length < 1500000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v))) ? v : '';
  const idv = (v, i, pre) => typeof v === 'string' && /^[a-z][a-z0-9-]{0,40}$/.test(v) ? v : `${pre}${i + 1}`;
  const hhmm = v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '';
  const https = v => { const s = str(v, 400); try { const u = new URL(s); return u.protocol === 'https:' ? u.href : ''; } catch (e) { return ''; } };
  const lista = (v, max) => Array.isArray(v) ? v.slice(0, max) : [];

  // En el armador, lo que falta se ve con el ejemplo. En la página publicada nunca:
  // lo que el restaurante no llenó simplemente no aparece.
  Demo.sanear = (s, P, publica = false) => {
    const b = publica ? {...P.sitio, nombre: 'Restaurante', eslogan: '', direccion: '', referencia: '', galeria: []} : P.sitio;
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

  const llamar = async (fn, args) => {
    const r = await fetch(`${NUBE}/rest/v1/rpc/${fn}`, {method: 'POST', headers: {apikey: LLAVE, 'content-type': 'application/json'}, body: JSON.stringify(args)});
    if (r.status === 400) return null; // La dirección o el código llegó cortado: no es la conexión.
    if (!r.ok) throw new Error('error ' + r.status);
    return r.json();
  };

  // Pantalla sencilla cuando una página no existe, está en pausa o no hay conexión.
  const aviso = (titulo, texto, reintentar) => {
    root.classList.remove('editor-espera');
    document.title = titulo;
    const boton = reintentar ? '<button type="button" onclick="location.reload()" style="margin-top:14px;min-height:44px;padding:0 24px;border:0;border-radius:999px;background:#1d1d1f;color:#fff;font:500 17px system-ui,sans-serif;cursor:pointer">Intentar de nuevo</button>' : '';
    document.body.innerHTML = `<main style="min-height:100svh;display:grid;place-content:center;justify-items:center;gap:10px;padding:24px;text-align:center;background:#fff;color:#1d1d1f;font:17px/1.5 system-ui,sans-serif"><h1 style="font:600 28px/1.1 system-ui,sans-serif;letter-spacing:-.02em;margin:0;color:inherit">${titulo}</h1><p style="margin:0;max-width:40ch;color:#6e6e73">${texto}</p>${boton}</main>`;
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
    document.querySelectorAll('[data-s="eslogan"]').forEach(el => { el.textContent = s.eslogan; el.hidden = !s.eslogan; });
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
        el.alt = custom ? '' : original.portada.alt;
      }
    });
    const bar = document.querySelector('.sv-bar');
    if (bar && custom) {
      if (original.bar === null) original.bar = bar.innerHTML;
      const editar = origen && origen.tipo === 'local'
        ? `<a href="../armar/?id=${encodeURIComponent(origen.id)}">Editar</a><a class="gold" href="../armar/?id=${encodeURIComponent(origen.id)}#enviar">Publicar</a>`
        : origen && origen.tipo === 'borrador' ? ''
        : origen && origen.tipo === 'enlace'
          ? `<a class="gold" href="../armar/#c=${origen.c}">Abrir en el armador</a>`
          : '';
      bar.innerHTML = `<span>Vista previa de ${Demo.esc(s.nombre)}, hecha con ${Demo.esc((window.CONFIG || {}).marca || "")}.</span>${editar}`;
      bar.hidden = Demo.publica;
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
      Demo.filtrar();
      Demo.pintarEstado(document.documentElement.lang === 'en');
    };
    setInterval(() => Demo.pintarEstado(document.documentElement.lang === 'en'), 60000);
    addEventListener('message', e => {
      if (e.origin !== location.origin || !e.data || e.data.type !== 'maitre-sitio') return;
      root.classList.remove('editor-espera');
      aplicar(Demo.sanear(e.data.sitio, P), true);
    });
    const q = new URLSearchParams(location.search);
    const direccion = q.get('s'), borrador = q.get('v');
    if (direccion || borrador) {
      const abrir = async () => {
        let datos = null;
        if (direccion) {
          Demo.publica = true;
          const clave = 'maitre-r:' + direccion;
          try { datos = JSON.parse(sessionStorage.getItem(clave)); sessionStorage.removeItem(clave); } catch (e) {}
          if (!datos) datos = await llamar('ver_pagina', {p_direccion: direccion});
        } else datos = await llamar('ver_borrador', {p_id: borrador});
        if (!datos) return aviso('Esta página no está disponible', direccion ? 'Revisa que la dirección esté bien escrita, o pregúntale al negocio.' : 'El enlace llegó incompleto o ya no existe.');
        if (datos.plantilla !== P.id && /^(lino|lona|seda|titanio|silicio|ceniza|bruma|chispa)$/.test(datos.plantilla)) return location.replace(datos.plantilla + '.html' + location.search);
        origen = {tipo: direccion ? 'publica' : 'borrador'};
        aplicar(Demo.sanear(datos, P, !!direccion), true);
        root.classList.remove('editor-espera');
        // La dirección que ve el cliente es la corta: /r/?lafonda
        if (direccion) { try { history.replaceState(null, '', '../r/?' + encodeURIComponent(direccion) + location.hash); } catch (e) {} }
        if (/^#[a-z][a-z0-9-]*$/.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView();
      };
      abrir().catch(() => aviso('No se pudo cargar la página', 'Revisa tu conexión a internet e inténtalo de nuevo.', true));
      return;
    }
    if (root.classList.contains('editor-espera')) setTimeout(() => root.classList.remove('editor-espera'), 2500);
    try { if (window.parent !== window) window.parent.postMessage({type: 'maitre-lista', plantilla: P.id}, location.origin); } catch (e) {}

    const id = q.get('sitio');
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
