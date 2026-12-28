import { Check } from "lucide-react"

import { WaButton } from "@/components/wa-button"
import { techo, vista } from "@/inicio/vistas"
import { cn } from "@/lib/utils"
import { MARCA } from "@/lib/marca"
import { Telefono } from "@/componentes/equipos"
import { PLANTILLAS, type InfoPlantilla } from "./plantillas"
import type { DatosPlantilla, PlantillaId, Sitio } from "./tipos"

type Props = {
  sitio: Sitio | null
  datos: DatosPlantilla | null
  elegir: (id: PlantillaId) => void
  cambiar: (fn: (s: Sitio) => Sitio) => void
  cargando: PlantillaId | null
}

export function PasoEstilo({ sitio, datos, elegir, cambiar, cargando }: Props) {
  return (
    <div role="radiogroup" aria-label="Plantilla" className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <Grupo titulo="Tiendas de ropa" grupo="ropa" {...{ sitio, datos, elegir, cambiar, cargando }} />
      <Grupo titulo="Tecnología y otras tiendas" grupo="tecnologia" {...{ sitio, datos, elegir, cambiar, cargando }} />
      <Grupo titulo="Restaurantes" grupo="restaurante" {...{ sitio, datos, elegir, cambiar, cargando }} />
      <div className="flex flex-col gap-4 rounded-[24px] bg-card p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="grid gap-1">
          <p className="text-[19px] leading-tight font-semibold tracking-[-0.02em]">¿Quieres algo único?</p>
          <p className="text-[15px] leading-snug text-pretty text-muted-foreground">Con el plan Firma la diseñamos desde cero, solo para tu marca.</p>
        </div>
        <WaButton variant="secondary" className="shrink-0 self-start sm:self-center" message="Hola, me interesa el plan Firma: una página diseñada a la medida para mi negocio.">
          Escribir a {MARCA}
        </WaButton>
      </div>
    </div>
  )
}

function Grupo({ titulo, grupo, ...p }: Props & { titulo: string; grupo: InfoPlantilla["grupo"] }) {
  return (
    <section aria-label={titulo}>
      <h2 className="mb-4 text-[21px] font-semibold tracking-[-0.02em]">{titulo}</h2>
      <div className={cn("grid gap-4 sm:grid-cols-2", grupo !== "tecnologia" && "xl:grid-cols-3")}>
        {PLANTILLAS.filter((x) => x.grupo === grupo).map((x) => (
          <Tarjeta key={x.id} x={x} {...p} />
        ))}
      </div>
    </section>
  )
}

function Tarjeta({ x, sitio, datos, elegir, cambiar, cargando }: Props & { x: InfoPlantilla }) {
  const sel = sitio?.plantilla === x.id
  const foto = `${x.id}-${sel && datos?.id === x.id ? sitio.paleta : x.acabado}`
  const ver = vista(foto) ? foto : `${x.id}-${x.acabado}`
  return (
    <div className={cn("relative flex h-[430px] flex-col overflow-hidden rounded-[24px] bg-card p-6 transition-shadow has-[[role=radio]:focus-visible]:ring-[3px] has-[[role=radio]:focus-visible]:ring-ring/60", sel && "shadow-[inset_0_0_0_2px_var(--foreground)]")}>
      <button type="button" role="radio" aria-checked={sel} onClick={() => elegir(x.id)} className="text-left outline-none after:absolute after:inset-0">
        <span className="flex items-center justify-between gap-3">
          <span className="text-[24px] leading-none font-semibold tracking-[-0.03em]">{x.nombre}</span>
          <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border border-input transition-colors", sel && "border-foreground bg-foreground text-background")} aria-hidden="true">
            {sel && <Check className="size-3.5" strokeWidth={3} />}
          </span>
        </span>
        <span className="mt-2 block text-[15px] leading-snug font-medium">{x.para}</span>
        <span className="mt-1 block text-[14px] leading-snug text-pretty text-muted-foreground">{x.desc}</span>
      </button>
      {sel && datos?.id === x.id && (
        <div role="group" aria-label="Colores" className="relative z-10 mt-4 flex flex-wrap items-center gap-1.5">
          {datos.paletas.map((pal) => (
            <button
              key={pal.id}
              type="button"
              aria-pressed={sitio.paleta === pal.id}
              aria-label={pal.nombre}
              title={pal.nombre}
              onClick={() => cambiar((s) => ({ ...s, paleta: pal.id }))}
              className={cn("flex h-9 items-center rounded-full bg-muted px-1.5 ring-2 transition outline-none focus-visible:ring-ring", sitio.paleta === pal.id ? "ring-foreground" : "ring-transparent hover:bg-secondary")}
            >
              <span className="flex -space-x-1.5" aria-hidden="true">
                {pal.muestra.map((c) => (
                  <span key={c} className="size-6 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)]" style={{ background: c }} />
                ))}
              </span>
            </button>
          ))}
        </div>
      )}
      <div className="pointer-events-none mt-5 flex min-h-0 flex-1 justify-center" aria-hidden="true">
        <Telefono techo={techo(ver)} className="w-[190px] drop-shadow-[0_16px_24px_rgba(0,0,0,0.2)]">
          <img src={vista(ver)} alt="" width={560} height={1134} loading="lazy" decoding="async" className={cn("block w-full transition-opacity", cargando === x.id && "opacity-40")} />
        </Telefono>
      </div>
    </div>
  )
}
