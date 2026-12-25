import { useEffect, useRef, type RefObject } from "react"

/**
 * Motor de las páginas Max. Una escena es una sección muy alta con un escenario fijo adentro:
 * mientras la página baja, el escenario no se mueve y el avance va de 0 a 1.
 */
export type Medida = { w: number; h: number; movil: boolean; /** true cuando el avance ya se detuvo. */ quieto: boolean }
type Escena = { el: HTMLElement; pinta: (p: number, m: Medida) => void; arriba: number; largo: number; alto: number; ancho: number; p: number; pintado: number; quieto: boolean; suave: number; entra: boolean }

const escenas = new Set<Escena>()
let pedido = 0
let antes = 0

export const reducido = () => matchMedia("(prefers-reduced-motion: reduce)").matches
export const tope = (x: number, a = 0, b = 1) => Math.min(Math.max(x, a), b)
/** 0 antes de a, 1 después de b, con arranque y frenado suaves. */
export const tramo = (p: number, a: number, b: number) => {
  const x = tope((p - a) / (b - a))
  return x * x * (3 - 2 * x)
}
export const mezcla = (a: number, b: number, k: number) => a + (b - a) * k
/** Aparece entre a y b, y se va entre c y d. */
export const ventana = (p: number, a: number, b: number, c: number, d: number) => tramo(p, a, b) * (1 - tramo(p, c, d))
/** Valor suave entre varias claves [avance, valor]. */
export const claves = (p: number, k: [number, number][]) => {
  if (p <= k[0][0]) return k[0][1]
  for (let i = 1; i < k.length; i++) if (p <= k[i][0]) return mezcla(k[i - 1][1], k[i][1], tramo(p, k[i - 1][0], k[i][0]))
  return k[k.length - 1][1]
}

function medir(e: Escena) {
  const r = e.el.getBoundingClientRect()
  const fijo = e.el.firstElementChild as HTMLElement | null
  e.arriba = r.top + scrollY
  e.alto = fijo?.offsetHeight ?? innerHeight
  e.ancho = fijo?.offsetWidth ?? innerWidth
  e.largo = Math.max(1, r.height - e.alto)
  if (e.entra) {
    // Sección normal: avanza mientras va entrando a la pantalla.
    e.alto = innerHeight
    e.arriba -= e.alto * 0.8
    e.largo = Math.max(1, r.height * 0.7)
  }
}

function latido(ahora: number) {
  pedido = 0
  const dt = Math.min(ahora - (antes || ahora - 16), 64)
  antes = ahora
  let sigue = false
  for (const e of escenas) {
    const y = scrollY - e.arriba
    // Lejos de la pantalla no se dibuja nada.
    const cerca = y > -e.alto * 1.2 && y < e.largo + e.alto * 1.2
    const meta = tope(y / e.largo)
    if (!cerca) {
      e.p = meta
      continue
    }
    e.p = e.suave && Math.abs(meta - e.p) > 0.00006 ? mezcla(e.p, meta, 1 - Math.exp((-dt * e.suave) / 1000)) : meta
    const quieto = e.p === meta
    if (e.p !== e.pintado || quieto !== e.quieto) {
      e.pintado = e.p
      e.quieto = quieto
      e.pinta(e.p, { w: e.ancho, h: e.alto, movil: e.ancho < 768, quieto })
    }
    if (e.p !== meta) sigue = true
  }
  if (sigue) pedir()
  else antes = 0
}
const pedir = () => {
  if (!pedido) pedido = requestAnimationFrame(latido)
}
const remedir = () => {
  escenas.forEach((e) => {
    medir(e)
    e.pintado = -1
  })
  pedir()
}

/**
 * Llama a `pinta` con el avance (0 a 1) cada vez que cambia. `suave`: qué tan rápido alcanza al dedo; 0 lo sigue exacto.
 * `entra`: para secciones sin escenario fijo, el avance se mide mientras aparecen en pantalla.
 */
export function useEscena(ref: RefObject<HTMLElement | null>, pinta: (p: number, m: Medida) => void, { suave = 11, entra = false } = {}) {
  const f = useRef(pinta)
  f.current = pinta
  const repintar = useRef(() => {})
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const e: Escena = { el, pinta: (p, m) => f.current(p, m), arriba: 0, largo: 1, alto: 1, ancho: 1, p: 0, pintado: -1, quieto: false, suave: reducido() ? 0 : suave, entra }
    medir(e)
    e.p = tope((scrollY - e.arriba) / e.largo)
    if (!escenas.size) {
      addEventListener("scroll", pedir, { passive: true })
      addEventListener("resize", remedir)
    }
    escenas.add(e)
    // Si algo de arriba cambia de alto (una foto, una letra), las escenas de abajo se corren.
    const ro = new ResizeObserver(remedir)
    ro.observe(document.body)
    repintar.current = () => {
      e.pintado = -1
      pedir()
    }
    pedir()
    return () => {
      ro.disconnect()
      escenas.delete(e)
      if (!escenas.size) {
        removeEventListener("scroll", pedir)
        removeEventListener("resize", remedir)
      }
    }
  }, [ref, suave, entra])
  return () => repintar.current()
}
