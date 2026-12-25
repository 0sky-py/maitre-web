// Un enlace directo a una sección (…/#max) se abre antes de que exista el contenido, así que el navegador
// se queda arriba. Aquí se busca otra vez cuando ya está dibujada, y se corrige si las fuentes o las fotos
// mueven algo. En cuanto la persona toca la página, no se vuelve a mover.
export function irASeccion() {
  const id = decodeURIComponent(location.hash.slice(1))
  const entrada = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
  // Al recargar o volver atrás, el navegador ya regresa solo a donde estaba.
  if (!id || (entrada && entrada.type !== "navigate")) return
  let seguir = true
  const parar = () => {
    seguir = false
  }
  for (const e of ["wheel", "touchstart", "pointerdown", "keydown"]) addEventListener(e, parar, { once: true, passive: true })
  const ir = () => {
    if (seguir) document.getElementById(id)?.scrollIntoView({ behavior: "instant" })
  }
  requestAnimationFrame(() => setTimeout(ir, 50))
  void document.fonts?.ready.then(() => requestAnimationFrame(ir))
  if (document.readyState !== "complete") addEventListener("load", () => setTimeout(ir, 100), { once: true })
  setTimeout(parar, 3000)
}
