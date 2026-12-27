import { useEffect, useRef, useState, type RefObject } from "react"

import { RAIZ } from "@/lib/marca"
import { puedeVideo, Video } from "./video"

declare const __PELIS__: Record<string, string>

type Conexion = { saveData?: boolean; effectiveType?: string }
type Pincel = CanvasRenderingContext2D
interface Rollo {
  cargar(): void
  parar(): void
  /** Dibuja el avance p (0 a 1) en la caja dada. Devuelve false si todavía no hay nada que mostrar. */
  dibujar(ctx: Pincel, p: number, x: number, y: number, w: number, h: number, calma: number): boolean
}

/** Cuántos cuadros sueltos hay de respaldo por película. */
export const SUELTOS = 120

/**
 * Respaldo para los navegadores que no abren video cuadro por cuadro: la misma película en fotos sueltas (000.webp, 001.webp...).
 * Primero carga unas pocas repartidas por toda la película y después rellena las de en medio.
 */
class Fotos implements Rollo {
  private fotos: (HTMLImageElement | null)[] = Array(SUELTOS).fill(null)
  private cerca: number[] = Array(SUELTOS).fill(-1)
  private cola: number[] = []
  private activa = false
  private ultimo = -1

  constructor(
    private carpeta: string,
    private version: string,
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
      for (let j = 0; j < SUELTOS; j++) if (this.cerca[j] < 0 || Math.abs(j - i) < Math.abs(j - this.cerca[j])) this.cerca[j] = i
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

  dibujar(ctx: Pincel, p: number, x: number, y: number, w: number, h: number, calma: number) {
    const f = p * (SUELTOS - 1)
    const i = Math.floor(f)
    const a = this.fotos[i]
    const b = this.fotos[Math.min(i + 1, SUELTOS - 1)]
    if (a && b) {
      this.adelantar(i)
      ctx.drawImage(a, x, y, w, h)
      const k = f - i + (Math.round(f - i) - (f - i)) * calma
      if (k > 0.03) {
        ctx.globalAlpha = k
        ctx.drawImage(b, x, y, w, h)
        ctx.globalAlpha = 1
      }
      return true
    }
    const c = this.cerca[Math.round(f)]
    if (c < 0) return false
    ctx.drawImage(this.fotos[c]!, x, y, w, h)
    return true
  }
}

/** La persona pidió ahorrar datos, o su internet es muy lento. */
function ahorra() {
  const c = (navigator as Navigator & { connection?: Conexion }).connection
  return !!c?.saveData || /2g/.test(c?.effectiveType ?? "")
}

/** Proporción de los cuadros: anchos en computadora y cuadrados en celular (el centro del mismo cuadro). */
export const ANCHA = 1.6

/** Prepara la película y la empieza a cargar cuando la sección está por aparecer. */
export function usePelicula(nombre: string, cerca: RefObject<HTMLElement | null>, alCargar: () => void, margen: string) {
  const [movil] = useState(() => matchMedia("(max-width: 767px)").matches)
  const aviso = useRef(alCargar)
  aviso.current = alCargar
  const rollo = useRef<Rollo>(null)
  useEffect(() => {
    const el = cerca.current
    if (!el) return
    let vivo = true
    const pieza = `${nombre}/${movil ? "c" : "g"}`
    const ruta = `${RAIZ}max/${pieza}`
    const version = __PELIS__[pieza] ?? ""
    const avisa = () => aviso.current()
    const pone = (r: Rollo) => {
      rollo.current?.parar()
      rollo.current = r
      r.cargar()
    }
    const fotos = () => vivo && pone(new Fotos(ruta, version, avisa))
    const empieza = async () => {
      if (ahorra() || !(await puedeVideo())) return fotos()
      const memoria = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
      if (vivo) pone(new Video(`${ruta}.mp4?${version}`, avisa, fotos, memoria <= 3 ? 3 : 4))
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        void empieza()
      },
      { rootMargin: `${margen} 0px` }
    )
    io.observe(el)
    return () => {
      vivo = false
      io.disconnect()
      rollo.current?.parar()
      rollo.current = null
    }
  }, [cerca, margen, movil, nombre])
  return { rollo, cuadrada: movil }
}

/** Ajusta el lienzo a su tamaño en pantalla y devuelve el pincel, listo para dibujar en píxeles de la página. */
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
