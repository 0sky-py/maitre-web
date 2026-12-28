import { useEffect, useRef, useState, type RefObject } from "react"

import { RAIZ } from "@/lib/marca"
import { alVer } from "@/lib/ver"
import { claves, tope, type Claves } from "./motor"
import { abrePantalla, type Caja, type Pantalla } from "./pantalla"
import { puedeVideo, Video } from "./video"

/** Huella y número de cuadros de cada película, por carpeta. Sale de vite.config.ts. */
declare const __PELIS__: Record<string, { v: string; n: number }>

type Conexion = { saveData?: boolean; effectiveType?: string }
interface Rollo {
  cargar(): void
  parar(): void
  repite(): void
  /** Dibuja el avance p (0 a 1) en la caja dada, si ya hay algo que mostrar. */
  dibujar(p: number, c: Caja, calma: number): void
}

/** Cuántos cuadros sueltos hay de respaldo por película. */
export const SUELTOS = 120

/**
 * Respaldo para los navegadores que no abren video cuadro por cuadro: la misma película en fotos sueltas (000.webp, 001.webp...).
 * Primero carga unas pocas repartidas por toda la película y después rellena las de en medio.
 */
class Fotos implements Rollo {
  private fotos: (HTMLImageElement | null)[] = Array(SUELTOS).fill(null)
  private cola: number[] = []
  private activa = false
  private ultimo = -1

  constructor(
    private carpeta: string,
    private version: string,
    /** Cuadros de la película completa: de cada cuatro, uno va también como foto suelta. */
    private total: number,
    private pantalla: Pantalla,
    private avisa: () => void
  ) {}

  cargar() {
    if (this.activa) return
    this.activa = true
    const vistos = new Set<number>()
    const agrega = (i: number) => {
      if (i >= SUELTOS || vistos.has(i)) return
      vistos.add(i)
      this.cola.push(i)
    }
    agrega(0)
    agrega(SUELTOS - 1)
    for (let paso = 32; paso >= (ahorra() ? 4 : 1); paso /= 2) for (let i = 0; i < SUELTOS; i += paso) agrega(i)
    for (let i = 0; i < 6; i++) this.siguiente()
  }

  private siguiente() {
    const i = this.activa ? this.cola.shift() : undefined
    if (i === undefined) return
    const img = new Image()
    img.decoding = "async"
    img.src = `${this.carpeta}/${String(i).padStart(3, "0")}.webp?${this.version}`
    img.onload = () => {
      this.fotos[i] = img
      this.avisa()
      this.siguiente()
    }
    img.onerror = () => this.siguiente()
  }

  /** Deja listos los cuadros que siguen, según hacia dónde va el dedo. No abre todos de una vez, para no llenar la memoria del teléfono. */
  private adelantar(i: number) {
    if (i === this.ultimo) return
    const hacia = i > this.ultimo ? 1 : -1
    this.ultimo = i
    for (let k = 1; k <= 4; k++) this.fotos[i + hacia * k]?.decode().catch(() => {})
  }

  parar() {
    this.activa = false
    this.cola = []
  }
  repite() {
    this.avisa()
  }

  dibujar(p: number, c: Caja, calma: number) {
    const { fotos, pantalla } = this
    const exacto = p * (SUELTOS - 1)
    const f = exacto + (Math.round(exacto) - exacto) * calma
    let i = Math.floor(f)
    let j = Math.ceil(f)
    this.adelantar(i)
    while (i >= 0 && !fotos[i]) i--
    while (j < SUELTOS && !fotos[j]) j++
    if (i < 0 && j >= SUELTOS) return
    if (i < 0) i = j
    if (j >= SUELTOS) j = i
    const a = lugar(i, this.total)
    const b = lugar(j, this.total)
    // En la pantalla solo se guardan los de alrededor.
    for (const x of pantalla.guardados()) if (Math.abs(x - a) > 12 && x !== b) pantalla.quita(x)
    if (!pantalla.tiene(a)) void pantalla.pon(a, fotos[i]!)
    if (!pantalla.tiene(b)) void pantalla.pon(b, fotos[j]!)
    const r = j > i ? tope((f - i) / (j - i)) : 0
    pantalla.pinta(c, a + (b - a) * r, a, b, r)
  }
}

/** Qué cuadro de la película es cada foto suelta. */
const lugar = (i: number, total: number) => Math.round((i * (total - 1)) / (SUELTOS - 1))

/** La persona pidió ahorrar datos, o su internet es muy lento. */
function ahorra() {
  const c = (navigator as Navigator & { connection?: Conexion }).connection
  return !!c?.saveData || /2g/.test(c?.effectiveType ?? "")
}

/** Proporción de los cuadros: anchos en computadora y cuadrados en celular (el centro del mismo cuadro). */
export const ANCHA = 1.6

/**
 * Ajusta las claves de una película para que cada parada caiga en un cuadro completo (que también sea foto suelta), y da el
 * punto de reposo: el cuadro completo que sigue en la dirección en que se venía bajando o subiendo.
 */
export function cuadrar(nombre: string, pelicula: Claves) {
  const total = __PELIS__[`${nombre}/g`].n
  const cinta = pelicula.map(([p, v]): [number, number] => [p, lugar(Math.round(v * (SUELTOS - 1)), total) / (total - 1)])
  const f = (p: number) => claves(p, cinta) * (total - 1)
  const reposo = (p: number, hacia: 1 | -1) => {
    const aqui = f(p)
    const meta = hacia > 0 ? Math.ceil(aqui - 1e-4) : Math.floor(aqui + 1e-4)
    let a = p
    let b = tope(p + hacia * 0.012)
    // Donde la película casi no avanza, el cuadro que sigue queda muy lejos: ahí se queda donde está.
    if (Math.abs(aqui - meta) < 1e-4 || (f(b) - meta) * hacia < 0) return p
    for (let k = 0; k < 22; k++) {
      const m = (a + b) / 2
      if ((f(m) - meta) * hacia < 0) a = m
      else b = m
    }
    return b
  }
  return { cinta, reposo }
}

/** Prepara la película y la empieza a cargar cuando la sección está por aparecer. */
export function usePelicula(nombre: string, seccion: RefObject<HTMLElement | null>, lienzo: RefObject<HTMLCanvasElement | null>, fondo: string, alCargar: () => void, margen: string) {
  const [movil] = useState(() => matchMedia("(max-width: 767px)").matches)
  /** La tarjeta gráfica no pudo: se vuelve a empezar en un lienzo normal. */
  const [plana, setPlana] = useState(false)
  const aviso = useRef(alCargar)
  aviso.current = alCargar
  const pantalla = useRef<Pantalla>(null)
  const rollo = useRef<Rollo>(null)
  useEffect(() => {
    const el = seccion.current
    const c = lienzo.current
    if (!el || !c) return
    let vivo = true
    const tipo = movil ? "c" : "g"
    const pieza = `${nombre}/${tipo}`
    const ruta = `${RAIZ}max/${pieza}`
    const { v, n } = __PELIS__[pieza]
    const avisa = () => aviso.current()
    const corte = new AbortController()

    const empieza = async () => {
      const abre = async () => {
        // Se baja aparte. Mientras llega, o si no llega, los cuadros vecinos solo se mezclan.
        const r = await fetch(`${ruta}-mapa.webp?${v}`, { signal: corte.signal, priority: "low" })
        if (!r.ok) return
        const m = await createImageBitmap(await r.blob())
        if (vivo) p.mapa(m)
        m.close()
        avisa()
      }
      const p = abrePantalla(c, tipo, n, fondo, plana, () => {
        void abre().catch(() => {})
        rollo.current?.repite()
      })
      pantalla.current = p
      const pone = (x: Rollo) => {
        rollo.current?.parar()
        rollo.current = x
        x.cargar()
      }
      const fotos = () => vivo && pone(new Fotos(ruta, v, n, p, avisa))
      void abre().catch(() => {})
      if (ahorra() || !(await puedeVideo())) return fotos()
      if (vivo) pone(new Video(`${ruta}.mp4?${v}`, p, avisa, fotos))
    }
    const deja = alVer(
      el,
      (seVe) => {
        if (!seVe) return
        deja()
        void empieza()
      },
      { rootMargin: `${margen} 0px` }
    )
    return () => {
      vivo = false
      deja()
      corte.abort()
      rollo.current?.parar()
      rollo.current = null
      pantalla.current?.cierra()
      pantalla.current = null
    }
  }, [seccion, lienzo, fondo, margen, movil, nombre, plana])

  /** Dibuja el avance p de la película en la caja dada, dentro de un escenario de w por h. */
  const dibuja = (p: number, w: number, h: number, c: Caja, calma: number, luz = 1) => {
    try {
      if (pantalla.current) pantalla.current.luz = luz
      pantalla.current?.limpia(w, h, movil ? 2 : 1.5)
      rollo.current?.dibujar(p, c, calma)
    } catch (e) {
      if (plana) throw e
      setPlana(true)
    }
  }
  return { dibuja, cuadrada: movil, plana }
}

/** Ajusta un lienzo normal a su tamaño en pantalla y devuelve el pincel, listo para dibujar en píxeles de la página. */
export function pincel(c: HTMLCanvasElement, w: number, h: number, maximo = 2) {
  const dpr = Math.min(devicePixelRatio || 1, maximo)
  const W = Math.round(w * dpr)
  const H = Math.round(h * dpr)
  if (c.width !== W || c.height !== H) {
    c.width = W
    c.height = H
  }
  const ctx = c.getContext("2d")!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.imageSmoothingQuality = "high"
  return ctx
}
