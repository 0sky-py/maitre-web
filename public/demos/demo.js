// Funciones compartidas por los demos: avisos cortos y la vista previa del mensaje de WhatsApp.
{
  if (location.hash === '#vista') document.documentElement.classList.add('vista');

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
    money(n) { return 'Q' + n.toLocaleString('es-GT'); }
  };

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-demo-msg]');
    if (t) { e.preventDefault(); Demo.toast(t.dataset.demoMsg); }
  });
}
