import { useState } from "react"

import { Repisa } from "@/componentes/repisa"
import { Button } from "@/components/ui/button"
import { WaButton } from "@/components/wa-button"
import { otros, plantillas, tipos, type PlantillaVenta } from "@/data"
import { cn } from "@/lib/utils"
import { verFoto } from "@/armar/fotos"
import { Telefono } from "@/componentes/equipos"
import { techo, vista } from "./vistas"

export function Plantillas() {
  const [tipo, setTipo] = useState("")
  const lista = plantillas.filter((p) => !tipo || p.tipo === tipo)
  return (
    <Repisa
      id="plantillas"
      titulo="Plantillas."
      resto="Cada una, de un material distinto."
      className="bg-placa pt-16 pb-12 md:pt-24 md:pb-16"
      clave={tipo}
      filtro={
        <div role="group" aria-label="Tipo de negocio" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
          {[{ id: "", nombre: "Todas" }, ...tipos].map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tipo === t.id}
              onClick={() => setTipo(t.id)}
              className="h-11 shrink-0 rounded-full bg-background px-5 text-[15px] font-medium transition-colors outline-none hover:bg-texto/8 focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:bg-texto aria-pressed:text-background"
            >
              {t.nombre}
            </button>
          ))}
        </div>
      }
    >
      {lista.map((p) => (
        <Tarjeta key={p.id} p={p} />
      ))}
    </Repisa>
  )
}

/** Una plantilla: se le cambia el acabado y el teléfono muestra cómo queda. */
function Tarjeta({ p }: { p: PlantillaVenta }) {
  const [acabado, setAcabado] = useState(p.acabados[0]?.id ?? "")
  const nombre = acabado ? `${p.id}-${acabado}` : p.id
  const elegido = p.acabados.find((a) => a.id === acabado)
  return (
    <article className="relative flex h-[650px] w-[min(82vw,340px)] flex-col overflow-hidden rounded-[28px] bg-background p-7 md:h-[680px] md:w-[370px]">
      <div className="min-h-[136px]">
        <h3 className="text-[28px] leading-none font-semibold tracking-[-0.03em]">{p.nombre}</h3>
        <p className="mt-2.5 text-[17px] leading-snug font-medium text-balance">{p.para}</p>
        <p className="mt-1.5 text-[15px] leading-snug text-pretty text-suave">{p.detalle}</p>
      </div>
      <div className="mt-3 flex h-9 items-center">
        {p.acabados.length > 0 ? (
          <fieldset className="flex items-center gap-1">
            <legend className="sr-only">Acabado de {p.nombre}</legend>
            {p.acabados.map((a) => (
              <label key={a.id} title={a.nombre} className="relative grid size-8 cursor-pointer place-items-center rounded-full has-checked:ring-2 has-checked:ring-texto has-focus-visible:ring-4 has-focus-visible:ring-ring/50">
                <input type="radio" name={`acabado-${p.id}`} value={a.id} checked={a.id === acabado} onChange={() => setAcabado(a.id)} className="absolute inset-0 cursor-pointer opacity-0" />
                <span className="size-[22px] rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.14)]" style={{ background: a.color }} />
                <span className="sr-only">{a.nombre}</span>
              </label>
            ))}
            <span className="ml-2 text-[14px] text-suave" aria-live="polite">
              {elegido?.nombre}
            </span>
          </fieldset>
        ) : (
          <span className="text-[14px] text-suave">Acabado a tu medida</span>
        )}
      </div>
      <div className="mt-4 flex gap-2.5">
        {p.armable ? (
          <Button asChild>
            <a href={`armar/?plantilla=${p.id}`} aria-label={`Usar la plantilla ${p.nombre}`}>
              Usar
            </a>
          </Button>
        ) : (
          <WaButton message="Hola, quiero una página diseñada a la medida para mi negocio.">Pedir una así</WaButton>
        )}
        <Button variant="secondary" asChild>
          <a href={`demos/${p.id}.html`} aria-label={`Ver el demo de ${p.nombre}`}>
            Ver demo
          </a>
        </Button>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-[300px] flex justify-center" aria-hidden="true">
        <Telefono techo={techo(nombre)} className="w-[68%] drop-shadow-[0_18px_30px_rgba(0,0,0,0.22)]">
          <img key={nombre} src={vista(nombre)} alt="" width={560} height={1134} loading="lazy" decoding="async" className="block w-full motion-safe:animate-[enciende_0.5s_ease-out_both]" />
        </Telefono>
      </div>
    </article>
  )
}

/** Otros negocios: qué plantilla les queda, o a la medida. */
export function Otros() {
  return (
    <Repisa titulo="¿Vendes otra cosa?" resto="También te queda." className="bg-placa py-16 md:py-24">
      {otros.map((o) => (
        <a
          key={o.nombre}
          href={o.con ? `armar/?plantilla=${o.con}${o.plan ? `&plan=${o.plan}` : ""}` : "#contacto"}
          className="group relative h-[430px] w-[min(74vw,300px)] overflow-hidden rounded-[28px] bg-texto text-white outline-offset-4 md:h-[480px] md:w-[340px]"
        >
          <img
            src={verFoto(`u:${o.foto}`, 720, 1016)}
            srcSet={[480, 720, 1000].map((w) => `${verFoto(`u:${o.foto}`, w, Math.round(w * 1.412))} ${w}w`).join(", ")}
            sizes="340px"
            alt=""
            loading="lazy"
            decoding="async"
            className={cn("absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]")}
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
          <span className="absolute inset-x-0 bottom-0 p-7">
            <span className="block text-[26px] leading-tight font-semibold tracking-[-0.025em]">{o.nombre}</span>
            <span className="mt-1.5 block text-[16px] leading-snug text-pretty text-white/85">{o.texto}</span>
          </span>
        </a>
      ))}
    </Repisa>
  )
}
