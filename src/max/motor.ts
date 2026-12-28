import { useEffect, useRef, type RefObject } from "react"

/**
 * Motor de las páginas Max. Una escena es una sección muy alta con un escenario fijo adentro:
 * mientras la página baja, el escenario no se mueve y el avance va de 0 a 1.
 */
export type Medida = { w: number; h: number; movil: boolean; /** De 0 (en movimiento) a 1 (ya se detuvo). */ calma: number }
type Escena = { el: HTMLElement; pinta: (p: number, m: Medida) => void; reposo?: (p: number, hacia: 1 | -1) => number; arriba: number; largo: number; alto: number; ancho: number; p: number; v: number; pintado: number; calma: number; suave: number; entra: boolean }
export type Claves = [number, number][]

const escenas = new Set<Escena>()
let pedido = 0
let antes = 0
/** Con rueda de ratón la página avanza a brincos: se suaviza más que con el dedo. */
let rueda = false
/** Dónde estaba la página en el latido anterior, hacia dónde iba y cuándo se movió por última vez. */
let lugar = -1
let hacia: 1 | -1 = 1
let movio = 0
/** Milisegundos sin moverse para dar por hecho que la página se detuvo. */
const PAUSA = 70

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

const pendientes = new WeakMap<Claves, number[]>()
/**
 * Curva que pasa por todas las claves [avance, valor] sin cambios bruscos de velocidad y sin pasarse de ninguna
 * (Hermite monótona). Donde dos claves seguidas valen lo mismo, se queda quieta.
 */
export function claves(p: number, k: Claves) {
  const n = k.length - 1
  if (p <= k[0][0]) return k[0][1]
  if (p >= k[n][0]) return k[n][1]
  let m = pendientes.get(k)
  if (!m) {
    const s = k.slice(1).map(([x, y], i) => (y - k[i][1]) / (x - k[i][0]))
    m = k.map((_, i) => {
      if (i === 0 || i === n || s[i - 1] * s[i] <= 0) return 0
      const a = k[i][0] - k[i - 1][0]
      const b = k[i + 1][0] - k[i][0]
      return (3 * (a + b)) / ((2 * b + a) / s[i - 1] + (b + 2 * a) / s[i])
    })
    pendientes.set(k, m)
  }
  let i = 0
  while (p > k[i + 1][0]) i++
  const [x0, y0] = k[i]
  const [x1, y1] = k[i + 1]
  const h = x1 - x0
  const t = (p - x0) / h
  const t2 = t * t
  const t3 = t2 * t
  return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * h * m[i + 1]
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

/** Un resorte sin rebote: alcanza al dedo acelerando y frenando de a poco, así los brincos de la rueda se vuelven un solo movimiento. */
function alcanza(e: Escena, meta: number, dt: number) {
  const w = 2 / (rueda ? e.suave * 2 : e.suave)
  const x = w * dt
  const freno = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
  const falta = e.p - meta
  const t = (e.v + w * falta) * dt
  e.v = (e.v - w * t) * freno
  e.p = meta + (falta + t) * freno
  if (Math.abs(e.p - meta) < 0.00004 && Math.abs(e.v) < 0.0004) {
    e.p = meta
    e.v = 0
  }
}

function latido(ahora: number) {
  pedido = 0
  const dt = Math.min((ahora - (antes || ahora - 16)) / 1000, 0.05)
  antes = ahora
  if (scrollY !== lugar) {
    hacia = scrollY > lugar ? 1 : -1
    lugar = scrollY
    movio = ahora
  }
  const parada = ahora - movio > PAUSA
  let sigue = !parada
  for (const e of escenas) {
    const y = scrollY - e.arriba
    // Lejos de la pantalla no se dibuja nada.
    const cerca = y > -e.alto * 1.2 && y < e.largo + e.alto * 1.2
    let meta = tope(y / e.largo)
    if (!cerca) {
      e.p = meta
      e.v = 0
      continue
    }
    // Al detenerse, la escena puede elegir en qué punto cercano se queda.
    if (parada && e.reposo) meta = e.reposo(meta, hacia)
    if (e.suave && e.p !== meta) alcanza(e, meta, dt)
    else e.p = meta
    const calma = parada && e.p === meta ? Math.min(1, e.calma + dt / 0.35) : 0
    if (e.p !== e.pintado || calma !== e.calma) {
      e.pintado = e.p
      e.calma = calma
      e.pinta(e.p, { w: e.ancho, h: e.alto, movil: e.ancho < 768, calma })
    }
    if (e.p !== meta || calma < 1) sigue = true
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
const conRueda = (e: WheelEvent) => {
  rueda = e.deltaMode !== 0 || (Math.abs(e.deltaY) >= 60 && Number.isInteger(e.deltaY) && !e.deltaX)
}
const conDedo = () => {
  rueda = false
}

/**
 * Llama a `pinta` con el avance (0 a 1) cada vez que cambia. `suave`: segundos que tarda en alcanzar al dedo; 0 lo sigue exacto.
 * `entra`: para secciones sin escenario fijo, el avance se mide mientras aparecen en pantalla.
 * `reposo`: recibe el avance en que se detuvo la página y hacia dónde iba, y devuelve en cuál se queda la escena.
 */
export function useEscena(ref: RefObject<HTMLElement | null>, pinta: (p: number, m: Medida) => void, { suave = 0.13, entra = false, reposo }: { suave?: number; entra?: boolean; reposo?: (p: number, hacia: 1 | -1) => number } = {}) {
  const f = useRef(pinta)
  f.current = pinta
  const r = useRef(reposo)
  r.current = reposo
  const repintar = useRef(() => {})
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const quieta = reducido()
    const e: Escena = { el, pinta: (p, m) => f.current(p, m), reposo: (p, d) => r.current?.(p, d) ?? p, arriba: 0, largo: 1, alto: 1, ancho: 1, p: 0, v: 0, pintado: -1, calma: 1, suave: quieta ? 0 : suave, entra }
    medir(e)
    e.p = tope((scrollY - e.arriba) / e.largo)
    if (!escenas.size) {
      addEventListener("scroll", pedir, { passive: true })
      addEventListener("resize", remedir)
      addEventListener("wheel", conRueda, { passive: true })
      addEventListener("touchstart", conDedo, { passive: true })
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
        removeEventListener("wheel", conRueda)
        removeEventListener("touchstart", conDedo)
      }
    }
  }, [ref, suave, entra])
  return () => repintar.current()
}
