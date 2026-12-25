import { useRef, type ReactNode } from "react"

import { RAIZ } from "@/lib/marca"
import { claves, mezcla, reducido, tramo, useEscena, ventana, type Medida } from "./motor"
import { ANCHA, pincel, usePelicula } from "./pelicula"

export type Toma = {
  /** Cuándo aparece y cuándo se va, en avance de la sección (0 a 1). */
  de: number
  a: number
  titulo: string
  texto?: ReactNode
  /** En computadora, de qué lado va. En celular siempre va arriba, o abajo si `abajo`. */
  lado?: "izq" | "der" | "centro"
  abajo?: boolean
  /** Avance de la película que mejor la representa, para quien prefiere menos movimiento. */
  cuadro: number
}

/** Cómo se acomoda la película en el escenario según el avance: tamaño y posición en computadora y en celular. */
export type Encuadre = { zoom: [number, number][] | ((p: number, m: Medida) => number); x?: [number, number][]; y?: [number, number][]; /** Cuánto debe llenar toda la pantalla, de 0 a 1: para tomas que llegan a la orilla. */ cubre?: [number, number][]; /** Solo en celular: qué tan arriba del centro empieza el producto, en proporción al cuadro. Sirve para no quedar debajo del texto en pantallas bajas. */ despeja?: [number, number][] }

/** Hasta dónde llega el texto de arriba en celular, en píxeles. */
const TEXTO = 262

/** Sección con la película fija y los textos que van entrando. */
export function Cine({
  nombre,
  total,
  salto = 1,
  largo,
  tomas,
  pc,
  cel,
  fondo,
  pelicula,
  encima,
  alPintar,
  className = "",
  id,
}: {
  nombre: string
  total: number
  /** Usar uno de cada tantos cuadros. */
  salto?: number
  /** Alto de la sección, en pantallas. */
  largo: number
  tomas: Toma[]
  pc: Encuadre
  cel: Encuadre
  fondo: string
  /** Relación entre el avance de la sección y el de la película. */
  pelicula: [number, number][]
  encima?: ReactNode
  alPintar?: (p: number, m: Medida, caja: { x: number; y: number; w: number; h: number }) => void
  className?: string
  id?: string
}) {
  const sec = useRef<HTMLElement>(null)
  const lienzo = useRef<HTMLCanvasElement>(null)
  const textos = useRef<(HTMLDivElement | null)[]>([])
  const { peli, cuadrada } = usePelicula(nombre, total, sec, () => repintar(), salto)

  const repintar = useEscena(sec, (p, m) => {
    const c = lienzo.current
    if (!c) return
    const { w, h, movil } = m
    const e = movil ? cel : pc
    const z = typeof e.zoom === "function" ? e.zoom(p, m) : claves(p, e.zoom)
    // En celular los cuadros son cuadrados y se miden por el ancho; en computadora, por el alto.
    const forma = cuadrada ? 1 : ANCHA
    const dx = claves(p, e.x ?? [[0, 0]])
    const dy = claves(p, e.y ?? [[0, 0]])
    let alto = cuadrada ? w * z : h * z
    if (e.cubre) alto = mezcla(alto, Math.max(alto, (w * (1 + 2 * Math.abs(dx))) / forma, h * (1 + 2 * Math.abs(dy))), claves(p, e.cubre))
    const ancho = alto * forma
    const x = w / 2 - ancho / 2 + dx * w
    const centro = h / 2 + dy * h
    const y = (cuadrada && e.despeja ? Math.max(centro, TEXTO + claves(p, e.despeja) * alto) : centro) - alto / 2
    const ctx = pincel(c, w, h, movil ? 2 : 1.5)
    ctx.fillStyle = fondo
    ctx.fillRect(0, 0, w, h)
    peli.dibujar(ctx, interpola(p, pelicula), x, y, ancho, alto, m.quieto)
    // Lo que sale del cuadro se desvanece en la orilla, en vez de cortarse en línea recta.
    orilla(ctx, fondo, y, 1, w, alto)
    orilla(ctx, fondo, y + alto, -1, w, alto)
    sec.current?.style.setProperty("--p", p.toFixed(4))
    tomas.forEach((t, i) => {
      const el = textos.current[i]
      if (!el) return
      const primera = t.de <= 0
      const v = ventana(p, primera ? -1 : t.de, primera ? -0.5 : t.de + 0.035, t.a - 0.035, t.a)
      el.style.opacity = String(v)
      el.style.visibility = v < 0.01 ? "hidden" : "visible"
      el.style.transform = `translateY(${(tramo(p, t.a - 0.035, t.a) - (primera ? 0 : 1 - tramo(p, t.de, t.de + 0.035))) * -32}px)`
    })
    alPintar?.(p, m, { x, y, w: ancho, h: alto })
  })

  if (reducido()) return <Quieta {...{ nombre, tomas, total, fondo, className, id, cuadrada }} />

  return (
    <section ref={sec} id={id} className={`relative ${className}`} style={{ height: `${largo * 100}lvh`, background: fondo }}>
      <div className="sticky top-0 h-lvh overflow-hidden">
        <canvas ref={lienzo} aria-hidden="true" className="absolute inset-0 size-full" />
        {encima}
        {tomas.map((t, i) => (
          <div
            key={t.titulo}
            ref={(el) => {
              textos.current[i] = el
            }}
            className={`toma toma-${t.lado ?? "centro"} ${t.abajo ? "toma-abajo" : ""}`}
            style={{ opacity: t.de <= 0 ? 1 : 0 }}
          >
            <h2 className="max-titulo">{t.titulo}</h2>
            {t.texto && <p className="max-texto">{t.texto}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}

/** Oscurece la parte donde va el texto cuando la toma llena la pantalla. Aparece a partir de cierto avance. */
export function Sombra({ desde }: { desde: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-linear-to-t from-black via-black/55 via-22% to-transparent to-52% md:bg-linear-to-tr md:via-black/60 md:via-26%"
      style={{ opacity: `clamp(0, (var(--p, 0) - ${desde}) * 9, 1)` }}
    />
  )
}

/** Difumina una orilla del cuadro hacia el color del fondo. `fondo` va en hexadecimal de seis cifras. */
function orilla(ctx: CanvasRenderingContext2D, fondo: string, y: number, hacia: 1 | -1, w: number, alto: number) {
  if (hacia === 1 ? y <= 0 : y >= ctx.canvas.height / ctx.getTransform().d) return
  const largo = alto * 0.09 * hacia
  const g = ctx.createLinearGradient(0, y, 0, y + largo)
  g.addColorStop(0, fondo)
  g.addColorStop(1, `${fondo}00`)
  ctx.fillStyle = g
  ctx.fillRect(0, hacia === 1 ? y - 1 : y + largo - 1, w, Math.abs(largo) + 2)
}

/** Avance de la película sin suavizar entre claves: el dedo manda. */
const interpola = (p: number, k: [number, number][]) => {
  for (let i = 1; i < k.length; i++) {
    const [a, va] = k[i - 1]
    const [b, vb] = k[i]
    if (p <= b) return va + (vb - va) * Math.max(0, (p - a) / (b - a))
  }
  return k[k.length - 1][1]
}

/** Para quien pide menos movimiento: las mismas tomas, como fotos fijas una debajo de otra. */
function Quieta({ nombre, tomas, total, fondo, className, id, cuadrada }: { nombre: string; tomas: Toma[]; total: number; fondo: string; className: string; id?: string; cuadrada: boolean }) {
  return (
    <section id={id} className={`grid gap-20 py-20 ${className}`} style={{ background: fondo }}>
      {tomas.map((t) => (
        <div key={t.titulo} className="contenido grid items-center gap-8 md:grid-cols-2">
          <div>
            <h2 className="max-titulo">{t.titulo}</h2>
            {t.texto && <p className="max-texto">{t.texto}</p>}
          </div>
          <img src={`${RAIZ}max/${nombre}/${cuadrada ? "c" : "g"}/${String(Math.round(t.cuadro * (total - 1))).padStart(3, "0")}.webp`} alt="" width={cuadrada ? 1000 : 1600} height={1000} loading="lazy" className="w-full" />
        </div>
      ))}
    </section>
  )
}
