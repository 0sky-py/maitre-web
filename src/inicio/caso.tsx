import { Laptop, Telefono } from "@/componentes/equipos"
import { Button } from "@/components/ui/button"
import { WaButton } from "@/components/wa-button"
import { caso } from "@/data"
import { techo, vista } from "./vistas"

/** Una tienda que ya está vendiendo, con capturas de su página. */
export function Caso() {
  return (
    <section id="caso" aria-label={caso.nombre} className="overflow-hidden py-16 md:py-28">
      <div className="contenido grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-center lg:gap-16">
        <div>
          <h2 className="t-titulo text-balance">
            {caso.nombre}. <span className="text-suave">Una tienda de verdad, hecha por nosotros.</span>
          </h2>
          <p className="mt-5 max-w-[44ch] text-[19px] leading-snug text-pretty text-suave md:text-[21px]">{caso.texto}</p>
          <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {caso.hechos.map((h) => (
              <div key={h.titulo} className="border-t pt-4">
                <dt className="text-[17px] leading-snug font-semibold text-balance">{h.titulo}</dt>
                <dd className="mt-1 text-[15px] leading-snug text-pretty text-suave">{h.texto}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild>
              <a href={caso.direccion} target="_blank" rel="noopener">
                Visitar {caso.dominio}
              </a>
            </Button>
            <WaButton variant="secondary" message={`Hola, vi la tienda de ${caso.nombre} y quiero una así para mi negocio.`}>
              Quiero una así
            </WaButton>
          </div>
        </div>
        <div className="relative mx-auto w-[min(66vw,280px)] max-lg:order-first md:w-full lg:mx-0 lg:w-[calc(100%+5vw)]" role="img" aria-label={`La página de ${caso.nombre} en una computadora y en un celular`}>
          <Laptop className="max-md:hidden">
            <img src={vista("mf-pc")} alt="" width={1280} height={800} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
          </Laptop>
          <Telefono techo={techo("mf-cel")} className="drop-shadow-[0_22px_34px_rgba(0,0,0,0.28)] md:absolute md:right-[1%] md:-bottom-[9%] md:w-[23%]">
            <img src={vista("mf-cel")} alt="" width={560} height={1134} loading="lazy" decoding="async" className="block w-full" />
          </Telefono>
        </div>
      </div>
    </section>
  )
}
