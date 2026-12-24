import { Heart, Plus, Scale } from "lucide-react"

import type { Color } from "@/armar/tipos"
import { cn } from "@/lib/utils"
import { useTienda } from "./estado"
import { Foto } from "./foto"
import { agotado, conOpciones, cuota, descuento, dinero, enOferta, fotosDe, type Producto } from "./util"

export function Precio({ p, grande, className }: { p: Producto; grande?: boolean; className?: string }) {
  const { sitio } = useTienda()
  const desde = p.grupos?.some((g) => g.opciones.some((o) => o.mas)) ? "Desde " : ""
  return (
    <div className={cn("leading-snug", className)}>
      <p className={cn("font-semibold tabular-nums", grande ? "text-[21px]" : "text-[17px]")}>
        {desde}
        {dinero(p.precio)}
        {enOferta(p) && (
          <>
            {" "}
            <s className="font-normal text-suave">
              <span className="sr-only">Antes </span>
              {dinero(p.antes!)}
            </s>
          </>
        )}
      </p>
      {!!sitio.cuotas && p.precio >= 500 && (
        <p className="text-[13px] text-suave">
          o {cuota(p.precio, sitio.cuotas)} al mes en {sitio.cuotas} cuotas
        </p>
      )}
    </div>
  )
}

export function Puntos({ colores, max = 5 }: { colores: Color[]; max?: number }) {
  return (
    <span className="flex items-center gap-1.5" role="img" aria-label={`Colores: ${colores.map((c) => c.nombre).join(", ")}`}>
      {colores.slice(0, max).map((c) => (
        <span key={c.nombre} className="size-3 rounded-full inset-ring inset-ring-black/15" style={{ background: c.hex }} />
      ))}
      {colores.length > max && <span className="text-[12px] text-suave">+{colores.length - max}</span>}
    </span>
  )
}

export function BotonFavorito({ p, className }: { p: Producto; className?: string }) {
  const { favoritos, favorito } = useTienda()
  const si = favoritos.includes(p.id)
  return (
    <button
      type="button"
      onClick={() => favorito(p.id)}
      aria-pressed={si}
      aria-label={si ? `Quitar ${p.nombre} de favoritos` : `Guardar ${p.nombre} en favoritos`}
      className={cn("grid size-10 place-items-center rounded-full bg-fondo/70 text-texto backdrop-blur-md transition hover:bg-fondo", className)}
    >
      <Heart className={cn("size-[18px] transition", si && "fill-[#e0344b] text-[#e0344b]")} />
    </button>
  )
}

/** Producto en cuadrícula y en repisas. En la plantilla de componentes muestra datos de la ficha y deja comparar. */
export function Tarjeta({ p, className, tecnica }: { p: Producto; className?: string; tecnica?: boolean }) {
  const { ir, agregar, comparar, comparando, conBolsa } = useTienda()
  const fuera = agotado(p)
  const opciones = conOpciones(p)
  const segunda = fotosDe(p)[1]
  const marcado = comparando.includes(p.id)
  const abrir = (e: { currentTarget: HTMLElement }) => ir({ v: "producto", id: p.id }, e.currentTarget)
  return (
    <article data-producto className={cn("group relative flex flex-col", className)}>
      <div className="relative overflow-hidden rounded-3xl bg-placa">
        <button type="button" onClick={abrir} tabIndex={-1} aria-hidden="true" className="block w-full">
          <span data-foto className="block bg-placa">
            <Foto id={p.foto} alt="" sizes="(min-width: 1024px) 290px, 45vw" className={cn("funde aspect-square w-full transition-opacity duration-300", segunda && "md:group-hover:opacity-0", fuera && "opacity-55")} />
          </span>
          {segunda && <Foto id={segunda} alt="" sizes="(min-width: 1024px) 290px, 45vw" className="funde absolute inset-0 hidden aspect-square w-full opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block" />}
        </button>
        <span className="pointer-events-none absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {enOferta(p) && !fuera && <span className="rounded-full bg-oferta px-2.5 py-1 text-[12px] leading-none font-semibold text-fondo">-{descuento(p)} %</span>}
          {(fuera || p.etiqueta) && <span className="rounded-full bg-fondo/80 px-2.5 py-1 text-[12px] leading-none font-medium backdrop-blur-md">{fuera ? "Agotado" : p.etiqueta}</span>}
        </span>
        <BotonFavorito p={p} className="absolute top-2.5 right-2.5" />
        {!fuera && conBolsa && (
          <button
            type="button"
            onClick={(e) => (opciones ? abrir(e) : agregar(p))}
            aria-label={opciones ? `Elegir opciones de ${p.nombre}` : `Agregar ${p.nombre} a la bolsa`}
            className="absolute right-2.5 bottom-2.5 grid size-11 place-items-center rounded-full bg-boton text-sobre shadow-lg ring-1 shadow-black/20 ring-black/10 transition hover:scale-105"
          >
            <Plus className="size-5" />
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-1 pt-4">
        {(p.colores?.length ?? 0) > 1 && <Puntos colores={p.colores!} />}
        <h3 className="text-[17px] leading-[1.25] font-semibold tracking-[-0.014em]">
          <button type="button" onClick={abrir} className="text-left hover:underline hover:underline-offset-4">
            {tecnica && p.marca && <span className="block text-[13px] font-normal tracking-normal text-suave">{p.marca}</span>}
            {p.nombre}
          </button>
        </h3>
        {tecnica && p.ficha?.length ? (
          <p className="line-clamp-2 text-[14px] leading-snug text-suave">
            {p.ficha
              .slice(0, 3)
              .map((d) => d.v)
              .join(", ")}
          </p>
        ) : (
          p.desc && <p className="line-clamp-2 text-[14px] leading-snug text-suave">{p.desc}</p>
        )}
        <div className="mt-auto pt-1.5">
          <Precio p={p} />
          {tecnica && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 text-[13px]">
              <span className={cn("whitespace-nowrap", p.quedan !== undefined && p.quedan > 0 && p.quedan <= 3 ? "text-oferta" : "text-suave")}>{existencias(p)}</span>
              {!!p.ficha?.length && (
                <button type="button" aria-pressed={marcado} onClick={() => comparar(p.id)} className={cn("-mr-1 inline-flex items-center gap-1 rounded-full px-2 py-1", marcado ? "bg-texto text-fondo" : "text-enlace hover:underline")}>
                  <Scale className="size-3.5" />
                  {marcado ? "Comparando" : "Comparar"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export function existencias(p: Producto): string {
  if (p.quedan === undefined) return ""
  if (p.quedan === 0) return "Agotado"
  if (p.quedan === 1) return "Queda 1"
  if (p.quedan <= 3) return `Quedan ${p.quedan}`
  return "Disponible"
}

/** Tarjeta grande de "Lo nuevo": el nombre arriba y la foto ocupando toda la parte de abajo. */
export function TarjetaGrande({ p }: { p: Producto }) {
  const { ir } = useTienda()
  return (
    <article data-producto className="w-[min(82vw,372px)]">
      <button
        type="button"
        onClick={(e) => ir({ v: "producto", id: p.id }, e.currentTarget)}
        className="group relative flex h-[470px] w-full flex-col overflow-hidden rounded-[28px] bg-tarjeta text-left shadow-[0_2px_14px_rgba(0,0,0,0.07)] transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.13)] md:h-[500px]"
      >
        <span className="block px-7 pt-7">
          <span className="block min-h-5 text-[13px] font-medium text-oferta">{enOferta(p) ? `Ahorra ${dinero(p.antes! - p.precio)}` : p.etiqueta}</span>
          <span className="t-sub mt-1 block text-balance">{p.nombre}</span>
          <span className="mt-2 block text-[15px] text-suave">
            Desde {dinero(p.precio)}
            {(p.colores?.length ?? 0) > 1 && (
              <span className="mt-2.5 block">
                <Puntos colores={p.colores!} />
              </span>
            )}
          </span>
        </span>
        <span data-foto className="relative mt-5 block min-h-0 flex-1 overflow-hidden">
          <Foto id={p.foto} alt="" ratio={1.15} sizes="372px" className="size-full transition-transform duration-700 group-hover:scale-[1.03]" />
        </span>
      </button>
    </article>
  )
}
