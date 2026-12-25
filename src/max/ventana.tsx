import { useEffect, useRef, type ReactNode } from "react"

import { mezcla, reducido, tope, tramo, useEscena, type Medida } from "./motor"
import { pincel } from "./pelicula"

type Foco = { x: number; y: number; zoom: number }
type Corte = { /** Renglones en pantalla ancha y en celular. */ ancho: string[]; alto: string[]; /** Letra por la que se entra: debe ser maciza en el centro (X, Z). */ entrada: string }

/**
 * La foto llena la pantalla y, al bajar, retrocede hasta quedar metida dentro de las letras del nombre.
 * Es un solo lienzo: se dibujan las letras y la foto se pinta únicamente encima de ellas.
 */
export function Ventana({
  nombre,
  corte,
  foto,
  letra,
  espacio = -0.02,
  foco,
  luz,
  inicio,
  final,
  fondo,
  className = "",
}: {
  nombre: string
  corte: Corte
  /** src para el lienzo, según el ancho en píxeles. */
  foto: (w: number, movil: boolean) => string
  /** Familia y grosor, como en CSS: "800 Archivo". */
  letra: { peso: number; familia: string }
  espacio?: number
  /** Punto de la foto que queda al centro y su acercamiento, al empezar y al terminar. */
  foco: { pc: [Foco, Foco]; cel: [Foco, Foco] }
  /** Color que aclara la foto dentro de las letras, del centro hacia afuera. */
  luz?: [number, string][]
  inicio: ReactNode
  final: ReactNode
  fondo: string
  className?: string
}) {
  const sec = useRef<HTMLElement>(null)
  const lienzo = useRef<HTMLCanvasElement>(null)
  const ini = useRef<HTMLDivElement>(null)
  const fin = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement | null>(null)

  const repintar = useEscena(sec, (avance, m) => {
    // Con menos movimiento no hay acercamiento: se pasa de la foto al nombre de un solo corte.
    const p = reducido() ? (avance < 0.4 ? 0 : 1) : avance
    if (ini.current) {
      ini.current.style.opacity = String(1 - tramo(p, 0.02, 0.12))
      ini.current.style.transform = `translateY(${-40 * tramo(p, 0, 0.14)}px)`
    }
    if (fin.current) {
      const v = tramo(p, 0.74, 0.88)
      fin.current.style.opacity = String(v)
      fin.current.style.transform = `translateY(${(1 - v) * 28}px)`
    }
    if (lienzo.current) dibuja(lienzo.current, p, m)
  })

  function dibuja(c: HTMLCanvasElement, p: number, { w, h }: Medida) {
    const ctx = pincel(c, w, h)
    ctx.clearRect(0, 0, w, h)
    const f = img.current
    if (!f) return
    const parado = w / h < 0.9
    const renglones = parado ? corte.alto : corte.ancho
    // Tamaño final de la letra: el renglón más largo ocupa casi todo el ancho.
    const fuente = (t: number) => `${letra.peso} ${t}px ${letra.familia}`
    ctx.font = fuente(100)
    ctx.letterSpacing = `${espacio * 100}px`
    const largo = Math.max(...renglones.map((r) => ctx.measureText(r).width - espacio * 100))
    const inter = 0.86
    const tam = Math.min(((parado ? w * 0.88 : Math.min(w * 0.84, 1320)) / largo) * 100, (h * (parado ? 0.57 : 0.5)) / (renglones.length * inter))
    ctx.font = fuente(tam)
    ctx.letterSpacing = `${espacio * tam}px`
    const alza = 0.72 * tam // altura de las mayúsculas
    const altoTotal = alza + (renglones.length - 1) * inter * tam
    const cy = h * (parado ? 0.43 : 0.46)
    const linea = (i: number) => cy - altoTotal / 2 + alza + i * inter * tam
    const izq = (r: string) => w / 2 - (ctx.measureText(r).width - espacio * tam) / 2
    // Centro de la letra de entrada: ahí empieza el recorrido.
    const ie = renglones.findIndex((r) => r.includes(corte.entrada))
    const antes = renglones[ie].slice(0, renglones[ie].lastIndexOf(corte.entrada))
    const px = izq(renglones[ie]) + ctx.measureText(antes).width + (ctx.measureText(corte.entrada).width - espacio * tam) / 2
    const py = linea(ie) - alza / 2

    const k = tope((p - 0.04) / 0.66)
    const lejos = 1 - Math.pow(1 - k, 2.1)
    const grande = (1.7 * Math.max(w, h)) / (0.13 * tam)
    const s = Math.exp(Math.log(grande) * (1 - lejos))
    // Al alejarse, la letra de entrada viaja del centro de la pantalla a su lugar.
    const q = 1 / s
    const ox = w / 2 + (px - w / 2) * q
    const oy = h / 2 + (py - h / 2) * q
    if (k > 0) {
      // Primero las letras; después la foto se pinta solo encima de ellas.
      ctx.save()
      ctx.translate(ox, oy)
      ctx.scale(s, s)
      ctx.translate(-px, -py)
      ctx.fillStyle = "#000"
      renglones.forEach((r, i) => ctx.fillText(r, izq(r), linea(i)))
      ctx.restore()
      ctx.globalCompositeOperation = "source-in"
    }

    // La foto también retrocede, más despacio que las letras.
    const [fa, fb] = parado ? foco.cel : foco.pc
    const v = tramo(p, 0, 0.78)
    const base = Math.max(w / f.naturalWidth, h / f.naturalHeight) * mezcla(fa.zoom, fb.zoom, v)
    const fw = f.naturalWidth * base
    const fh = f.naturalHeight * base
    ctx.drawImage(f, tope(w / 2 - mezcla(fa.x, fb.x, v) * fw, w - fw, 0), tope(mezcla(h / 2, cy, v) - mezcla(fa.y, fb.y, v) * fh, h - fh, 0), fw, fh)

    if (luz && k > 0) {
      // Dentro de las letras, la foto se aclara con su propia luz para que el nombre se lea completo.
      const g = ctx.createRadialGradient(w / 2, cy, 0, w / 2, cy, Math.max(w, altoTotal * 1.6) * 0.5)
      luz.forEach(([q, c]) => g.addColorStop(q, c))
      ctx.globalCompositeOperation = "source-atop"
      ctx.globalAlpha = tramo(p, 0.25, 0.75)
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      ctx.globalAlpha = 1
    }
    ctx.globalCompositeOperation = "source-over"
  }

  useEffect(() => {
    const movil = innerWidth < 768
    const f = new Image()
    f.decoding = "async"
    f.fetchPriority = "high"
    f.src = foto(Math.min(2400, Math.round((movil ? innerHeight * 1.5 : innerWidth) * Math.min(devicePixelRatio, 2))), movil)
    let vivo = true
    // La letra tiene que estar lista antes de medirla.
    Promise.all([f.decode().catch(() => {}), document.fonts.load(`${letra.peso} 40px ${letra.familia}`, corte.ancho.join("")).catch(() => {})]).then(() => {
      if (!vivo || !f.naturalWidth) return
      img.current = f
      repintar()
    })
    return () => {
      vivo = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section ref={sec} className={`relative h-[330lvh] max-md:h-[300lvh] motion-reduce:h-[190lvh] ${className}`} style={{ background: fondo }}>
      <div className="sticky top-0 h-lvh overflow-hidden">
        <h1 className="sr-only">{nombre}</h1>
        <canvas ref={lienzo} aria-hidden="true" className="absolute inset-0 size-full" />
        <div ref={ini} className="absolute inset-x-0 bottom-0 flex h-svh flex-col items-center justify-end">
          {inicio}
        </div>
        <div ref={fin} className="absolute inset-x-0 top-[72%] px-6 text-center opacity-0 max-md:top-[78%]">
          {final}
        </div>
      </div>
    </section>
  )
}

/** Invitación a bajar: una línea de luz que recorre el camino. */
export function Baja({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col items-center gap-5 pb-7 text-center ${className}`}>
      <p className="px-6 text-[21px] font-medium tracking-[-0.015em] text-balance md:text-[26px]">{children}</p>
      <span aria-hidden="true" className="baja-linea" />
    </div>
  )
}

