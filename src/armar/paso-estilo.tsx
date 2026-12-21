import { Check } from "lucide-react"

import { Photo } from "@/components/photo"
import { WaButton } from "@/components/wa-button"
import { cn } from "@/lib/utils"
import { PLANTILLAS } from "./plantillas"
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
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <div role="radiogroup" aria-label="Estilo de la página" className="grid gap-4 md:grid-cols-3">
        {PLANTILLAS.map((p) => {
          const sel = sitio?.plantilla === p.id
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={sel}
              onClick={() => elegir(p.id)}
              className={cn(
                "group grid content-start overflow-hidden rounded-2xl border bg-card text-left shadow-xs transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                sel ? "border-primary ring-2 ring-primary" : "hover:border-foreground/30"
              )}
            >
              <span className="relative block">
                <Photo id={p.foto} alt="" ratio={3 / 2} widths={[320, 480, 720]} sizes="(min-width: 768px) 240px, 92vw" className="aspect-[3/2] w-full object-cover" />
                {cargando === p.id && <span className="absolute inset-0 animate-pulse bg-background/40" />}
              </span>
              <span className="grid gap-1.5 p-4">
                <span className="flex items-start justify-between gap-3">
                  <span className="font-semibold leading-snug">{p.nombre}</span>
                  <span
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded-full border",
                      sel && "border-primary bg-primary text-primary-foreground"
                    )}
                    aria-hidden="true"
                  >
                    {sel && <Check className="size-3.5" />}
                  </span>
                </span>
                <span className="text-sm text-muted-foreground">{p.para}</span>
                <span className="text-sm">{p.desc}</span>
              </span>
            </button>
          )
        })}
      </div>

      {sitio && datos && (
        <fieldset>
          <legend className="text-sm font-medium">Colores</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {datos.paletas.map((pal) => {
              const sel = sitio.paleta === pal.id
              return (
                <button
                  key={pal.id}
                  type="button"
                  aria-pressed={sel}
                  onClick={() => cambiar((s) => ({ ...s, paleta: pal.id }))}
                  className={cn(
                    "flex h-11 items-center gap-3 rounded-full border bg-card pr-4 pl-1.5 text-sm transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                    sel ? "border-primary ring-1 ring-primary" : "hover:border-foreground/30"
                  )}
                >
                  <span className="flex -space-x-1.5" aria-hidden="true">
                    {pal.muestra.map((c) => (
                      <span key={c} className="size-7 rounded-full border-2 border-card" style={{ background: c }} />
                    ))}
                  </span>
                  {pal.nombre}
                </button>
              )
            })}
          </div>
        </fieldset>
      )}

      <div className="flex flex-col gap-4 rounded-2xl border border-dashed bg-card/50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid gap-1">
          <p className="font-medium">¿Quieres algo único, como el demo Asta?</p>
          <p className="text-sm text-muted-foreground">El plan Firma se diseña a la medida de tu restaurante, con animaciones y reservas con calendario.</p>
        </div>
        <WaButton variant="outline" className="shrink-0" message="Hola, me interesa el plan Firma: una página hecha a la medida para mi restaurante.">
          Hablar con Maître
        </WaButton>
      </div>
    </div>
  )
}
