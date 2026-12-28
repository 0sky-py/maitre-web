import { useEffect, useRef, useState } from "react"
import Autoplay from "embla-carousel-autoplay"
import useEmblaCarousel from "embla-carousel-react"
import { Pause, Play } from "lucide-react"

import type { Lamina, Sitio } from "@/armar/tipos"
import { Flecha } from "@/componentes/repisa"
import { cn } from "@/lib/utils"
import { useTienda, type Ruta } from "./estado"
import { Foto } from "./foto"
import { cuota, dinero, reducido, sobre, type Producto } from "./util"

// ---------------------------------------------------------------- Carrusel grande (Embla)

const DURA = 6500

/** A dónde lleva una lámina: "arma", una categoría o un producto. */
export function rutaDe(ir: string | undefined, sitio: Sitio): Ruta | null {
  if (!ir) return null
  if (ir === "arma" || ir === "ofertas" || ir === "todo") return { v: ir }
  if (sitio.menu.some((c) => c.id === ir)) return { v: "categoria", id: ir }
  if (sitio.menu.some((c) => c.items.some((p) => p.id === ir))) return { v: "producto", id: ir }
  return null
}

export function Portada({ laminas }: { laminas: Lamina[] }) {
  const auto = useRef(Autoplay({ delay: DURA, stopOnInteraction: false, stopOnMouseEnter: true, stopOnFocusIn: true }))
  const varias = laminas.length > 1
  const [ref, api] = useEmblaCarousel({ loop: varias, duration: 32, active: varias }, varias && !reducido() ? [auto.current] : [])
  const [i, setI] = useState(0)
  const [corre, setCorre] = useState(varias && !reducido())
  const [pausa, setPausa] = useState(false)

  useEffect(() => {
    if (!api) return
    const sel = () => setI(api.selectedScrollSnap())
    const play = () => setCorre(true)
    const stop = () => setCorre(false)
    sel()
    api.on("select", sel).on("reInit", sel).on("autoplay:play", play).on("autoplay:stop", stop)
    return () => void api.off("select", sel).off("reInit", sel).off("autoplay:play", play).off("autoplay:stop", stop)
  }, [api])

  const alternar = () => {
    if (pausa) auto.current.play()
    else auto.current.stop()
    setPausa(!pausa)
  }

  if (!laminas.length) return null
  const tono = sobre(laminas[Math.min(i, laminas.length - 1)].fondo ?? "#f5f5f7")
  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Destacados"
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") api?.scrollNext()
        if (e.key === "ArrowLeft") api?.scrollPrev()
      }}
    >
      <div ref={ref} className="overflow-hidden">
        <div className="flex touch-pan-y">
          {laminas.map((l, k) => (
            <LaminaVista key={l.id + k} l={l} activa={k === i} primera={k === 0} etiqueta={`${k + 1} de ${laminas.length}`} />
          ))}
        </div>
      </div>
      {varias && (
        <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-2 transition-colors duration-500 sm:bottom-6" style={{ color: tono }}>
          <div className="flex h-9 items-center gap-0.5 rounded-boton bg-current/12 px-2.5 backdrop-blur-md">
            {laminas.map((l, k) => (
              <button key={l.id + k} type="button" onClick={() => api?.scrollTo(k)} aria-label={`Ir a ${l.titulo}`} aria-current={k === i} className="grid h-9 place-items-center px-1">
                <span className={cn("relative block h-2 overflow-hidden rounded-full bg-current/35 transition-[width] duration-500", k === i ? "w-9" : "w-2")}>
                  {k === i && (
                    <span
                      key={`${i}-${corre}`}
                      className={cn("absolute inset-0 origin-left rounded-full bg-current", corre && "motion-safe:animate-[avance_linear_forwards]")}
                      style={{ animationDuration: `${DURA}ms` }}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={alternar}
            aria-label={pausa ? "Reanudar el carrusel" : "Pausar el carrusel"}
            className="grid size-9 place-items-center rounded-full bg-current/12 backdrop-blur-md motion-reduce:hidden"
          >
            {pausa ? <Play className="size-3.5 fill-current" /> : <Pause className="size-3.5 fill-current" />}
          </button>
        </div>
      )}
    </section>
  )
}

function LaminaVista({ l, activa, primera, etiqueta }: { l: Lamina; activa: boolean; primera: boolean; etiqueta: string }) {
  const { sitio, ir, productos } = useTienda()
  const fondo = l.fondo ?? "#f5f5f7"
  const tono = sobre(fondo)
  const ruta = rutaDe(l.ir, sitio)
  const p = ruta?.v === "producto" ? productos.find((x) => x.id === ruta.id) : undefined
  const der = l.lado === "der"
  const Titulo = primera ? "h1" : "h2"
  return (
    <div role="group" aria-roledescription="lámina" aria-label={etiqueta} inert={!activa} className="relative h-[min(82svh,640px)] min-w-0 flex-[0_0_100%] overflow-hidden sm:h-[min(78svh,680px)]" style={{ background: fondo, color: tono }}>
      <Foto
        id={l.foto}
        alt=""
        ratio={0}
        widths={[640, 960, 1400, 1900]}
        sizes="(min-width: 768px) 72vw, 100vw"
        prioridad={primera}
        className={cn("lamina absolute inset-x-0 bottom-0 h-[66%] w-full md:inset-y-0 md:h-full md:w-[72%]", der ? "lamina-izq md:right-auto md:left-0" : "lamina-der md:right-0 md:left-auto")}
        style={{ objectPosition: `${l.foco ?? 50}% 50%` }}
      />
      <div className={cn("contenido relative flex h-full flex-col items-center pt-10 text-center md:justify-center md:pt-0 md:pb-10", der ? "md:items-end" : "md:items-start md:text-left")}>
        <div className={cn("max-w-[21rem] md:max-w-[27rem]", der && "md:text-left")}>
          <Titulo className="t-portada text-balance">{l.titulo}</Titulo>
          {l.texto && <p className="mt-3 text-[19px] leading-snug text-pretty opacity-85 md:mt-4 md:text-[23px]">{l.texto}</p>}
          {ruta && (
            <div className={cn("mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:mt-7 md:justify-start")}>
              <button
                type="button"
                onClick={() => ir(ruta)}
                className="h-11 rounded-boton px-6 text-[17px] font-medium transition-opacity hover:opacity-85"
                style={{ background: tono, color: tono === "#ffffff" ? "#1d1d1f" : "#ffffff" }}
              >
                {p ? "Comprar" : ruta.v === "arma" ? "Empezar" : "Ver más"}
              </button>
              {p && (
                <span className="text-[15px] opacity-85">
                  Desde {dinero(p.precio)}
                  {!!sitio.cuotas && <> o {cuota(p.precio, sitio.cuotas)} al mes</>}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/** Si la tienda no tiene láminas propias, el carrusel se arma con sus productos destacados. */
export function laminasDe(sitio: Sitio, productos: Producto[]): Lamina[] {
  const propias = (sitio.laminas ?? []).filter((l) => l.foto)
  if (propias.length) return propias
  return productos
    .filter((p) => p.destacado && p.foto)
    .slice(0, 4)
    .map((p) => ({ id: p.id, titulo: p.nombre, texto: p.desc, foto: p.foto!, ir: p.id }))
}

// ---------------------------------------------------------------- Galería de la ficha (Embla, con miniaturas)

export function Galeria({ fotos, nombre }: { fotos: string[]; nombre: string }) {
  const [ref, api] = useEmblaCarousel({ loop: false, duration: 26 })
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!api) return
    const sel = () => setI(api.selectedScrollSnap())
    sel()
    api.on("select", sel).on("reInit", sel)
    return () => void api.off("select", sel).off("reInit", sel)
  }, [api])
  // Al cambiar de color, vuelve a la primera foto.
  const llave = fotos.join()
  useEffect(() => api?.scrollTo(0, true), [api, llave])

  return (
    <div role="group" aria-roledescription="carrusel" aria-label={`Fotos de ${nombre}`}>
      <div className="relative">
        <div ref={ref} className="overflow-hidden rounded-placa bg-placa">
          <div className="flex touch-pan-y">
            {(fotos.length ? fotos : [""]).map((f, k) => (
              <div key={f + k} className="min-w-0 flex-[0_0_100%] bg-placa" inert={k !== i}>
                <Foto
                  id={f}
                  alt={k === 0 ? nombre : `${nombre}, foto ${k + 1}`}
                  prioridad={k === 0}
                  widths={[480, 800, 1200, 1600]}
                  sizes="(min-width: 1024px) 640px, 100vw"
                  className="funde aspect-square w-full"
                  style={k === 0 ? { viewTransitionName: "foto" } : undefined}
                />
              </div>
            ))}
          </div>
        </div>
        {fotos.length > 1 && (
          <div className="absolute right-4 bottom-4 hidden gap-2 md:flex">
            <Flecha lado="izq" onClick={() => api?.scrollPrev()} disabled={i === 0} className="bg-fondo/75 backdrop-blur-md hover:bg-fondo" />
            <Flecha lado="der" onClick={() => api?.scrollNext()} disabled={i === fotos.length - 1} className="bg-fondo/75 backdrop-blur-md hover:bg-fondo" />
          </div>
        )}
      </div>
      {fotos.length > 1 && (
        <div className="mt-4 flex flex-wrap justify-center gap-2.5">
          {fotos.map((f, k) => (
            <button
              key={f + k}
              type="button"
              onClick={() => api?.scrollTo(k)}
              aria-label={`Ver la foto ${k + 1}`}
              aria-current={k === i}
              className={cn("overflow-hidden rounded-campo bg-placa ring-2 ring-offset-2 ring-offset-fondo transition", k === i ? "ring-texto" : "opacity-70 ring-transparent hover:opacity-100")}
            >
              <Foto id={f} alt="" widths={[120, 180]} sizes="64px" className="funde size-14 md:size-16" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
