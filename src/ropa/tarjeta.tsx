import { useState } from "react"
import { Plus, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { useTienda } from "@/tienda/estado"
import { Foto } from "@/tienda/foto"
import { usePiel } from "@/tienda/piel"
import { BotonFavorito } from "@/tienda/tarjeta"
import { agotado, descuento, dinero, enOferta, fotosDe, hayTalla, tallasDe, type Producto } from "@/tienda/util"
import { conTalla, guardarTalla } from "./tallas"

export function PrecioRopa({ p, className }: { p: Producto; className?: string }) {
  return (
    <p className={cn("precio tabular-nums", className)}>
      {enOferta(p) && (
        <s className="mr-2 font-normal text-suave">
          <span className="sr-only">Antes </span>
          {dinero(p.antes!)}
        </s>
      )}
      <span className={cn(enOferta(p) && "text-oferta")}>{dinero(p.precio)}</span>
    </p>
  )
}

/** Los colores de una prenda. En la tarjeta también cambian la foto. */
export function Colores({ p, color, elegir, className }: { p: Producto; color?: string; elegir: (c: string) => void; className?: string }) {
  if ((p.colores?.length ?? 0) < 2) return null
  return (
    <div role="group" aria-label={`Colores de ${p.nombre}`} className={cn("-ml-1 flex flex-wrap", className)}>
      {p.colores!.map((c) => (
        <button key={c.nombre} type="button" title={c.nombre} aria-label={c.nombre} aria-pressed={c.nombre === color} onClick={() => elegir(c.nombre)} className="group/c grid size-6 place-items-center">
          <span className="size-3.5 rounded-full inset-ring inset-ring-black/15 outline-1 outline-offset-2 outline-transparent transition group-aria-pressed/c:outline-texto" style={{ background: c.hex }} />
        </button>
      ))}
    </div>
  )
}

/**
 * Prenda en cuadrículas y repisas: foto vertical, colores que cambian la foto y tallas ahí mismo.
 * En computadora las tallas salen al pasar el ratón; en el celular, con el botón de más.
 */
export function TarjetaRopa({ p, className, linea }: { p: Producto; className?: string; /** Nombre y precio en una misma línea. */ linea?: boolean }) {
  const { ir, agregar, conBolsa } = useTienda()
  const { ratio } = usePiel()
  const [color, setColor] = useState(p.colores?.[0]?.nombre)
  const [abre, setAbre] = useState(false)
  const fuera = agotado(p)
  const tallas = tallasDe(p)
  const [foto, segunda] = fotosDe(p, color)
  const abrir = (e: { currentTarget: HTMLElement }) => ir({ v: "producto", id: p.id }, e.currentTarget)
  const meter = (t?: string) => {
    if (t) guardarTalla(t)
    setAbre(false)
    agregar(p, { color, ...(t ? { opciones: conTalla(p, t) } : {}) })
  }
  const medidas = "(min-width: 1024px) 300px, 48vw"
  return (
    <article data-producto className={cn("prenda group relative flex min-w-0 flex-col", className)}>
      <div className="relative isolate overflow-hidden rounded-foto bg-placa">
        <button type="button" onClick={abrir} tabIndex={-1} aria-hidden="true" className="block w-full">
          <span data-foto className="block bg-placa">
            <Foto key={foto} id={foto} alt="" ratio={ratio} widths={[300, 480, 720]} sizes={medidas} className={cn("prenda-foto w-full transition-opacity duration-300", segunda && "pointer-fine:group-hover:opacity-0", fuera && "opacity-55")} style={{ aspectRatio: ratio }} />
          </span>
          {segunda && <Foto id={segunda} alt="" ratio={ratio} widths={[300, 480, 720]} sizes={medidas} className="prenda-foto absolute inset-0 hidden w-full opacity-0 transition-opacity duration-300 group-hover:opacity-100 pointer-fine:block" style={{ aspectRatio: ratio }} />}
        </button>
        <span className="pointer-events-none absolute top-2.5 left-2.5 flex flex-col items-start gap-1.5 md:top-3 md:left-3">
          {enOferta(p) && !fuera && <span className="sello bg-oferta text-fondo">-{descuento(p)} %</span>}
          {(fuera || p.etiqueta) && <span className="sello bg-fondo text-texto">{fuera ? "Agotado" : p.etiqueta}</span>}
        </span>
        <BotonFavorito p={p} className="corazon absolute top-1.5 right-1.5 bg-transparent text-[#141414] backdrop-blur-none hover:bg-white/50" />

        {!fuera && conBolsa && (
          <>
            {tallas && (
              <div className={cn("tira-tallas absolute inset-x-0 bottom-0 bg-fondo p-3 transition duration-200 pointer-fine:group-hover:visible pointer-fine:group-hover:translate-y-0 pointer-fine:group-focus-within:visible pointer-fine:group-focus-within:translate-y-0", abre ? "translate-y-0" : "invisible translate-y-full")}>
                <p className="mb-2 flex items-center justify-between text-[13px] text-suave">
                  {tallas.nombre === "Talla" ? "Elige tu talla" : tallas.nombre}
                  <button type="button" onClick={() => setAbre(false)} aria-label="Cerrar las tallas" className="-my-2 -mr-2 grid size-9 place-items-center pointer-fine:hidden">
                    <X className="size-4" />
                  </button>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {tallas.opciones.map((o) => (
                    <button key={o.nombre} type="button" disabled={!hayTalla(o)} data-agotada={!hayTalla(o)} aria-label={hayTalla(o) ? `Agregar ${p.nombre} en talla ${o.nombre}` : `Talla ${o.nombre}, agotada`} onClick={() => meter(o.nombre)} className="talla h-9 min-w-9 px-2 text-[14px]">
                      {o.nombre}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {!abre && (
              <button
                type="button"
                onClick={() => (tallas ? setAbre(true) : meter())}
                aria-label={tallas ? `Elegir la talla de ${p.nombre}` : `Agregar ${p.nombre} a la bolsa`}
                className={cn("mas absolute right-2 bottom-2 grid size-10 place-items-center rounded-boton bg-fondo text-texto shadow-[0_1px_6px_rgba(0,0,0,0.14)] transition hover:bg-boton hover:text-sobre", tallas && "pointer-fine:hidden")}
              >
                <Plus className="size-5" strokeWidth={1.8} />
              </button>
            )}
          </>
        )}
      </div>
      <div className="prenda-datos flex flex-1 flex-col gap-1 pt-3">
        <div className={cn(linea && "md:flex md:items-baseline md:justify-between md:gap-4")}>
          <h3 className="prenda-nombre min-w-0">
            <button type="button" onClick={abrir} className="text-left text-pretty hover:underline hover:decoration-1 hover:underline-offset-4">
              {p.nombre}
            </button>
          </h3>
          <PrecioRopa p={p} className="shrink-0" />
        </div>
        <Colores p={p} color={color} elegir={setColor} />
      </div>
    </article>
  )
}
