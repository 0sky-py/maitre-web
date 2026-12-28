import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

const reducido = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/** Flechas redondas de los carruseles. */
export function Flecha({ lado, onClick, disabled, className }: { lado: "izq" | "der"; onClick: () => void; disabled?: boolean; className?: string }) {
  const I = lado === "izq" ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={lado === "izq" ? "Anterior" : "Siguiente"}
      className={cn("grid size-11 place-items-center rounded-[var(--radius-boton,999px)] bg-texto/8 text-texto transition hover:bg-texto/14 disabled:opacity-35", className)}
    >
      <I className="size-5" />
    </button>
  )
}

/** Fila de tarjetas que se desliza con el dedo (es el scroll normal del celular) y con flechas en computadora. */
export function Repisa({ id, titulo, resto, accion, filtro, clave, children, className, enfocable }: { id?: string; titulo: string; resto?: string; accion?: ReactNode; /** Va entre el título y la fila. */ filtro?: ReactNode; /** Cuando cambia, la fila vuelve al principio. */ clave?: string; children: ReactNode; className?: string; /** Cuando adentro no hay enlaces ni botones, la fila se recorre con el teclado. */ enfocable?: boolean }) {
  const pista = useRef<HTMLDivElement>(null)
  const [borde, setBorde] = useState({ ini: true, fin: true })
  const medir = useCallback(() => {
    const el = pista.current
    if (el) setBorde({ ini: el.scrollLeft < 8, fin: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
  }, [])
  useEffect(() => {
    const el = pista.current
    if (!el) return
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [medir, children])
  useEffect(() => {
    if (pista.current) pista.current.scrollLeft = 0
  }, [clave])
  const mover = (d: number) => {
    const el = pista.current
    if (el) el.scrollBy({ left: d * Math.max(280, el.clientWidth * 0.8), behavior: reducido() ? "auto" : "smooth" })
  }
  return (
    <section id={id} className={cn("py-10 md:py-14", className)}>
      <div className="contenido flex items-end justify-between gap-6">
        <h2 className="t-titulo max-w-3xl text-balance">
          {titulo} {resto && <span className="text-suave">{resto}</span>}
        </h2>
        {accion}
      </div>
      {filtro && <div className="contenido mt-5 md:mt-6">{filtro}</div>}
      <div ref={pista} onScroll={medir} {...(enfocable ? { tabIndex: 0, role: "group", "aria-label": titulo } : {})} className="repisa mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:mt-8 md:gap-5">
        {children}
      </div>
      {!(borde.ini && borde.fin) && (
        <div className="contenido mt-2 hidden justify-end gap-3 md:flex">
          <Flecha lado="izq" onClick={() => mover(-1)} disabled={borde.ini} />
          <Flecha lado="der" onClick={() => mover(1)} disabled={borde.fin} />
        </div>
      )}
    </section>
  )
}
