import { useState, type CSSProperties } from "react"
import { ImageOff } from "lucide-react"

import { encuadre, verFoto } from "@/armar/fotos"
import { cn } from "@/lib/utils"

type Props = {
  id?: string
  alt: string
  /** Ancho entre alto del recorte; 0 deja la foto como es. */
  ratio?: number
  widths?: number[]
  sizes: string
  prioridad?: boolean
  className?: string
  style?: CSSProperties
}

/** Foto con varias resoluciones. Si falta o no carga, deja un recuadro neutro en su lugar. */
export function Foto({ id, alt, ratio = 1, widths = [320, 480, 720, 1000], sizes, prioridad, className, style }: Props) {
  const [mal, setMal] = useState("")
  if (!id || mal === id)
    return (
      <span className={cn("grid place-items-center bg-placa text-suave/60", className)} style={style} role={alt ? "img" : undefined} aria-label={alt || undefined}>
        <ImageOff className="size-6" strokeWidth={1.5} />
      </span>
    )
  const url = (w: number) => verFoto(id, w, ratio ? Math.round(w / ratio) : 0)
  const deStock = /^[up]:/.test(id)
  // Una foto con encuadre se pide más grande y se acerca dentro de su recuadro.
  const e = encuadre(id)
  if (e)
    return (
      <span className={cn("block overflow-hidden", className)} style={style}>
        <img
          src={url(Math.round(widths[Math.min(1, widths.length - 1)] * e.z))}
          srcSet={widths.map((w) => `${url(Math.round(w * e.z))} ${w}w`).join(", ")}
          sizes={sizes}
          alt={alt}
          loading={prioridad ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          onError={() => setMal(id)}
          className="size-full object-cover"
          style={{ transform: `scale(${e.z})`, transformOrigin: `${e.x}% ${e.y}%` }}
        />
      </span>
    )
  return (
    <img
      src={url(widths[Math.min(1, widths.length - 1)])}
      srcSet={deStock ? widths.map((w) => `${url(w)} ${w}w`).join(", ") : undefined}
      sizes={deStock ? sizes : undefined}
      alt={alt}
      loading={prioridad ? "eager" : "lazy"}
      fetchPriority={prioridad ? "high" : undefined}
      decoding="async"
      draggable={false}
      onError={() => setMal(id)}
      className={cn("object-cover", className)}
      style={style}
    />
  )
}
