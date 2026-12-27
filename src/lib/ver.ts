/**
 * Avisa cuando algo entra a la pantalla o sale de ella. Devuelve cómo dejar de avisar.
 * En un equipo lento pueden llegar varios avisos juntos: el que vale es el último.
 */
export function alVer(el: Element, avisa: (seVe: boolean) => void, opciones?: IntersectionObserverInit) {
  const io = new IntersectionObserver((avisos) => avisa(avisos[avisos.length - 1].isIntersecting), opciones)
  io.observe(el)
  return () => io.disconnect()
}
