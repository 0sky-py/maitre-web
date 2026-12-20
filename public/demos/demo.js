// Funciones compartidas por los demos: avisos cortos y la vista previa del mensaje de WhatsApp.
{
  if (location.hash.startsWith('#vista')) document.documentElement.classList.add('vista');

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
    '<p>En la página real, este botón abre WhatsApp con el mensaje listo para enviar.</p>' +
    '<div class="acts"><button type="button" data-copy>Copiar mensaje</button><button type="button" class="main" data-close>Listo</button></div>';
  document.body.appendChild(sheet);
  const msgBox = sheet.querySelector('.msg');
  sheet.querySelector('[data-close]').addEventListener('click', () => sheet.close());
  sheet.querySelector('[data-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(msgBox.textContent); Demo.toast('Mensaje copiado.'); }
    catch (e) { Demo.toast('No se pudo copiar. Selecciona el texto y cópialo.'); }
  });

  window.Demo = {
    toast(text) {
      toast.textContent = text;
      toast.classList.add('on');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('on'), 3200);
    },
    whatsapp(text) {
      msgBox.textContent = text;
      if (typeof sheet.showModal === 'function') sheet.showModal();
      else { sheet.setAttribute('open', ''); }
    },
    money(n) { return 'Q' + n.toLocaleString('es-GT'); },
    // Fotos de platos: 'u:id' de Unsplash o 'p:id' de Pexels, recortadas por su CDN a la medida exacta.
    pic(id, w, h) {
      const [src, k] = id.split(':');
      return src === 'p'
        ? `https://images.pexels.com/photos/${k}/pexels-photo-${k}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`
        : `https://images.unsplash.com/photo-${k}?auto=format&fit=crop&w=${w}&h=${h}&q=70`;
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
      return `<img class="ph-only ${cls}" src="${Demo.pic(id, w, h)}" srcset="${Demo.pic(id, w, h)} 1x, ${Demo.pic(id, w * 2, h * 2)} 2x" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async">`;
    }
  };


  // Fotos o ilustración. Las fotos (de Pexels) son la opción por defecto;
  // si no cargan (por ejemplo, en una vista previa sin acceso a Pexels), se muestra la ilustración.
  const root = document.documentElement;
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
