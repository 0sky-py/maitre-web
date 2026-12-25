import { useEffect, useRef, useState, type RefObject } from "react"

import { RAIZ } from "@/lib/marca"

type Conexion = { saveData?: boolean; effectiveType?: string }

/**
 * Una película en cuadros sueltos (000.webp, 001.webp...). Primero carga unos pocos repartidos por toda la película
 * y después rellena los de en medio: así responde al dedo desde el principio, aunque internet sea lento.
 */
export class Pelicula {
  private fotos: (HTMLImageElement | null)[]
  private cerca: number[]
  private cola: number[] = []
  private activa = false
  private ultimo = -1

  constructor(
    private carpeta: string,
    readonly total: number,
    private avisa: () => void,
    /** Carga uno de cada tantos cuadros: pesa menos, y la mezcla entre cuadros disimula el salto. */
    private salto = 1
  ) {
    this.fotos = Array(total).fill(null)
    this.cerca = Array(total).fill(-1)
  }

  cargar() {
    if (this.activa) return
    this.activa = true
    const c = (navigator as Navigator & { connection?: Conexion }).connection
    const ahorro = c?.saveData || /2g/.test(c?.effectiveType ?? "")
    const vistos = new Set<number>()
    const agrega = (i: number) => {
      if (i < this.total && !vistos.has(i) && (i % this.salto === 0 || i === this.total - 1)) {
        vistos.add(i)
        this.cola.push(i)
      }
    }
    agrega(0)
    agrega(this.total - 1)
    for (let paso = 32; paso >= (ahorro ? 4 : 1); paso /= 2) for (let i = 0; i < this.total; i += paso) agrega(i)
    for (let i = 0; i < 6; i++) this.siguiente()
  }

  private siguiente() {
    const i = this.activa ? this.cola.shift() : undefined
    if (i === undefined) return
    const img = new Image()
    img.decoding = "async"
    img.src = `${this.carpeta}/${String(i).padStart(3, "0")}.webp`
    img.onload = () => {
      this.fotos[i] = img
      for (let j = 0; j < this.total; j++) if (this.cerca[j] < 0 || Math.abs(j - i) < Math.abs(j - this.cerca[j])) this.cerca[j] = i
      this.avisa()
      this.siguiente()
    }
    img.onerror = () => this.siguiente()
  }

  /** Deja listos los cuadros que siguen, según hacia dónde va el dedo. No abre todos de una vez, para no llenar la memoria del teléfono. */
  private adelantar(i: number) {
    if (i === this.ultimo) return
    const hacia = i > this.ultimo ? this.salto : -this.salto
    this.ultimo = i
    for (let k = 1; k <= 4; k++) this.fotos[i + hacia * k]?.decode().catch(() => {})
  }

  parar() {
    this.activa = false
    this.cola = []
  }

  /**
   * Dibuja el avance p (0 a 1) en la caja dada. En movimiento mezcla los dos cuadros vecinos, para que no se note el salto;
   * al detenerse deja solo el más cercano, para que no se vea doble.
   */
  dibujar(ctx: CanvasRenderingContext2D, p: number, x: number, y: number, w: number, h: number, quieto = false) {
    const f = p * (this.total - 1)
    const i = Math.floor(f / this.salto) * this.salto
    const sig = Math.min(i + this.salto, this.total - 1)
    const a = this.fotos[i]
    const b = this.fotos[sig]
    if (a && b) {
      this.adelantar(i)
      ctx.drawImage(a, x, y, w, h)
      const r = sig > i ? (f - i) / (sig - i) : 0
      const k = quieto ? Math.round(r) : r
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

/** Proporción de los cuadros: anchos en computadora y cuadrados en celular (el centro del mismo cuadro). */
export const ANCHA = 1.6

/** Prepara la película y la empieza a cargar cuando la sección está por aparecer. */
export function usePelicula(nombre: string, total: number, cerca: RefObject<HTMLElement | null>, alCargar: () => void, salto = 1, margen = "120%") {
  const [movil] = useState(() => matchMedia("(max-width: 767px)").matches)
  const aviso = useRef(alCargar)
  aviso.current = alCargar
  const peli = useRef<Pelicula>(null)
  peli.current ??= new Pelicula(`${RAIZ}max/${nombre}/${movil ? "c" : "g"}`, total, () => aviso.current(), salto)
  useEffect(() => {
    const el = cerca.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          peli.current!.cargar()
          io.disconnect()
        }
      },
      { rootMargin: `${margen} 0px` }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [cerca, margen])
  return { peli: peli.current, cuadrada: movil }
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
