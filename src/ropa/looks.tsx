import { ImageOff } from "lucide-react"
import { useState } from "react"

import { verFoto } from "@/armar/fotos"
import type { Look, Punto } from "@/armar/tipos"
import { cn } from "@/lib/utils"
import type { Producto } from "@/tienda/util"

export type Prenda = { q: Punto; p: Producto }

/** Las prendas marcadas en un look, en el orden de sus puntos. */
export const prendasDe = (l: Look, productos: Producto[]): Prenda[] =>
  l.puntos.flatMap((q) => {
    const p = productos.find((x) => x.id === q.p)
    return p ? [{ q, p }] : []
  })

/**
 * La foto de un look llena su recuadro, y sus puntos se quedan sobre la prenda aunque la foto se recorte:
 * van dentro de una caja con las proporciones de la foto.
 */
export function FotoLook({
  look,
  className,
  foco = 0.3,
  activo,
  onPunto,
  puntos,
  prioridad,
}: {
  look: Look
  className?: string
  /** Qué altura de la foto se cuida al recortar: 0 arriba, 1 abajo. */
  foco?: number
  activo?: number
  onPunto?: (i: number) => void
  puntos?: Prenda[]
  prioridad?: boolean
}) {
  const [r, setR] = useState(2 / 3)
  const [mal, setMal] = useState("")
  const url = (w: number) => verFoto(look.foto, w, 0)
  const propia = !/^[up]:/.test(look.foto)
  // Sin foto no hay prenda que señalar: queda la lista de al lado.
  if (mal === look.foto)
    return (
      <div className={cn("relative grid place-items-center overflow-hidden rounded-foto bg-placa text-suave/60", className)}>
        <ImageOff className="size-7" strokeWidth={1.5} />
      </div>
    )
  return (
    <div className={cn("relative overflow-hidden rounded-foto bg-placa [container-type:size]", className)} style={{ "--w": `max(100cqw, calc(100cqh * ${r}))` } as React.CSSProperties}>
      <div className="absolute" style={{ width: "var(--w)", aspectRatio: r, left: "calc((100cqw - var(--w)) / 2)", top: `calc((100cqh - var(--w) / ${r}) * ${foco})` }}>
        <img
          src={url(900)}
          srcSet={propia ? undefined : [600, 900, 1300, 1800].map((w) => `${url(w)} ${w}w`).join(", ")}
          sizes={propia ? undefined : "(min-width: 1024px) 60vw, 100vw"}
          alt={look.titulo}
          loading={prioridad ? "eager" : "lazy"}
          fetchPriority={prioridad ? "high" : undefined}
          decoding="async"
          draggable={false}
          onLoad={(e) => {
            const { naturalWidth: w, naturalHeight: h } = e.currentTarget
            if (w && h) setR(w / h)
          }}
          onError={() => setMal(look.foto)}
          className="size-full object-cover"
        />
        {puntos?.map(({ q, p }, i) => (
          <button
            key={q.p + i}
            type="button"
            onClick={() => onPunto?.(i)}
            aria-label={`Ver ${p.nombre}`}
            aria-pressed={activo === i}
            className="punto absolute grid size-11 -translate-1/2 place-items-center"
            style={{ left: `${q.x}%`, top: `${q.y}%` }}
          >
            <span />
          </button>
        ))}
      </div>
    </div>
  )
}
