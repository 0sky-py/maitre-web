import { Fragment, useState } from "react"
import { Check, ChevronDown, Minus } from "lucide-react"

import { verFoto } from "@/armar/fotos"
import { Tarjeta, type Acabado } from "@/componentes/pago"
import { Button } from "@/components/ui/button"
import { comparacion, extras, planes, quetzales, type Plan } from "@/data"
import { waHref } from "@/lib/whatsapp"
import { cn } from "@/lib/utils"

export function Precios() {
  const [anual, setAnual] = useState(false)
  const [abierta, setAbierta] = useState(false)
  // En celular se ve un plan a la vez, y arriba se comparan los nombres y precios de todos.
  const chicos = planes.filter((p) => p.id !== "Max")
  const [cual, setCual] = useState(chicos.find((p) => p.destacado)?.id)
  return (
    <section id="precios" className="py-16 md:py-28">
      <div className="contenido flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <h2 className="t-titulo max-w-2xl text-balance">
          Precios claros. <span className="text-suave">Un pago para empezar y una mensualidad que ya trae todo.</span>
        </h2>
        <div role="radiogroup" aria-label="Forma de pago" className="flex h-11 rounded-full bg-placa p-1 text-[15px]">
          {[false, true].map((a) => (
            <label key={String(a)} className="relative grid cursor-pointer place-items-center rounded-full px-4 font-medium transition has-checked:bg-background has-checked:shadow-sm has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50">
              <input type="radio" name="cobro" checked={anual === a} onChange={() => setAnual(a)} className="absolute inset-0 cursor-pointer opacity-0" />
              {a ? "Por año" : "Por mes"}
            </label>
          ))}
        </div>
      </div>

      <div role="radiogroup" aria-label="Plan" className="contenido mt-7 grid grid-cols-4 gap-1.5 md:hidden">
        {chicos.map((p) => (
          <label
            key={p.id}
            className="relative grid cursor-pointer gap-0.5 rounded-2xl bg-placa py-3 text-center text-[clamp(12px,3.5vw,13.5px)] leading-tight font-semibold tracking-[-0.01em] ring-foreground transition has-checked:bg-background has-checked:ring-2 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
          >
            <input type="radio" name="plan" checked={cual === p.id} onChange={() => setCual(p.id)} className="absolute inset-0 cursor-pointer opacity-0" />
            {p.nombre}
            <span className="font-normal text-suave tabular-nums">{quetzales(anual ? p.anual : p.mes)}</span>
          </label>
        ))}
      </div>
      <div className="contenido mt-3 md:mt-12 md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:gap-3 lg:grid lg:grid-cols-4">
        {chicos.map((p, k) => (
          <Columna key={p.id} p={p} anual={anual} primera={k === 0} oculta={cual !== p.id} />
        ))}
      </div>
      <TarjetaMax p={planes.find((p) => p.id === "Max")!} anual={anual} />
      <p className="contenido mt-6 text-[15px] text-suave">
        {anual && "Por año pagas 10 meses y recibes 12. "}Todos los planes incluyen dominio, hosting, certificado de seguridad y soporte por WhatsApp.
      </p>

      <div className="contenido mt-10">
        <button type="button" onClick={() => setAbierta(!abierta)} aria-expanded={abierta} aria-controls="comparacion" className="flex h-14 w-full items-center justify-between border-y text-left text-[17px] font-medium transition-colors hover:text-jade">
          Comparar los planes
          <ChevronDown className={cn("size-5 transition-transform duration-300", abierta && "rotate-180")} />
        </button>
        <div id="comparacion" hidden={!abierta} className="overflow-x-auto [scrollbar-width:thin]">
          <table className="w-full min-w-[760px] text-[15px]">
            <thead>
              <tr>
                <th scope="col" className="sticky left-0 w-[29%] bg-background py-4 pr-4 text-left font-medium">
                  <span className="sr-only">Qué incluye</span>
                </th>
                {planes.map((p) => (
                  <th key={p.id} scope="col" className="w-[14.2%] px-2 py-4 text-left font-semibold">
                    {p.nombre}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparacion.map((f) => (
                <tr key={f.que} className="border-t">
                  <th scope="row" className="sticky left-0 bg-background py-3.5 pr-4 text-left font-normal">
                    {f.que}
                  </th>
                  {f.valores.map((v, k) => (
                    <td key={k} className="px-2 py-3.5">
                      {v === true ? (
                        <>
                          <Check className="size-[18px] text-jade" strokeWidth={2.4} aria-hidden="true" />
                          <span className="sr-only">Incluido</span>
                        </>
                      ) : v === false ? (
                        <>
                          <Minus className="size-[18px] text-suave/50" aria-hidden="true" />
                          <span className="sr-only">No incluido</span>
                        </>
                      ) : (
                        v
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="contenido mt-16 md:mt-24">
        <h3 className="t-sub">Y si te hace falta algo más.</h3>
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-5">
          {extras.map((x) => (
            <li key={x.nombre}>
              <img
                src={verFoto(`u:${x.foto}`, 600, 450)}
                srcSet={[320, 600, 900].map((w) => `${verFoto(`u:${x.foto}`, w, Math.round(w * 0.75))} ${w}w`).join(", ")}
                sizes="(min-width: 1024px) 284px, 46vw"
                alt=""
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full rounded-[20px] bg-placa object-cover"
              />
              <p className="mt-3.5 text-[17px] leading-snug font-semibold">{x.nombre}</p>
              <p className="mt-1 text-[15px] leading-snug text-pretty text-suave">{x.texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** El plan más completo va aparte, con su propia foto: es otro tipo de página. */
function TarjetaMax({ p, anual }: { p: Plan; anual: boolean }) {
  return (
    <div className="contenido mt-3 lg:mt-14">
      <article className="dark relative isolate grid overflow-hidden rounded-[28px] bg-black text-foreground lg:min-h-[480px] lg:grid-cols-2 lg:rounded-[32px]">
        <img src="max/volcan/facetas.webp" alt="" loading="lazy" decoding="async" className="aspect-[3/2] w-full object-cover lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:aspect-auto lg:h-full lg:w-[68%] lg:mask-l-from-55%" />
        <div className="p-7 md:p-10 lg:p-12">
          <h3 className="text-[40px] leading-none font-semibold tracking-[-0.04em] md:text-[52px]">{p.nombre}</h3>
          <p className="mt-3 max-w-xs text-[19px] leading-snug text-pretty text-suave">{p.desc}</p>
          <p className="mt-7 flex items-baseline gap-1.5" aria-live="polite">
            <span className="text-[38px] leading-none font-semibold tracking-[-0.045em] tabular-nums">{quetzales(anual ? p.anual : p.mes)}</span>
            <span className="text-[15px] text-suave">{anual ? "al año" : "al mes"}</span>
          </p>
          <p className="mt-2 text-[15px]">
            Desde {quetzales(p.instalacion)} <span className="text-suave">para empezar</span>
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Button asChild>
              <a href={waHref("Hola, me interesa el plan Max: una página de lanzamiento para mi producto. Mi producto es: ") ?? "#contacto"} target="_blank" rel="noopener" aria-label="Cotizar el plan Max">
                Cotizar
              </a>
            </Button>
            <Button asChild variant="secondary">
              <a href="demos/volcan.html">Ver un ejemplo</a>
            </Button>
          </div>
          <ul className="mt-8 grid max-w-sm gap-2.5 text-[15px] leading-snug">
            {p.puntos.map((x) => (
              <li key={x} className="flex gap-2.5">
                <Check className="mt-[3px] size-4 shrink-0 text-jade" strokeWidth={2.4} aria-hidden="true" />
                {x}
              </li>
            ))}
          </ul>
          <Asoma acabado="brasa" className="mt-8 max-w-sm lg:absolute lg:right-10 lg:bottom-10 lg:mt-0 lg:w-[290px]" />
        </div>
      </article>
    </div>
  )
}

/** Una tarjeta se asoma al pie del plan: ahí se puede cobrar con tarjeta. Lleva a la muestra. */
function Asoma({ acabado, className }: { acabado: Acabado; className?: string }) {
  return (
    <a
      href="#pagos"
      data-pago=""
      className={cn(
        "group/pago relative block overflow-hidden rounded-[22px] bg-black/5 px-5 pt-4.5 text-[15px] leading-snug outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-white/10 dark:backdrop-blur-xl",
        className
      )}
    >
      <span className="block font-semibold">Pagos con tarjeta</span>
      <span className="block text-foreground/75">Con cotización aparte</span>
      <span className="mx-auto mt-4 block h-[92px] w-[88%]">
        <Tarjeta acabado={acabado} mece="una vez" className="transition-transform duration-500 ease-out group-hover/pago:-translate-y-3" />
      </span>
    </a>
  )
}

function Columna({ p, anual, primera, oculta }: { p: Plan; anual: boolean; primera: boolean; /** En celular solo se ve el plan elegido. */ oculta: boolean }) {
  const armable = p.id !== "Firma"
  return (
    <article className={cn("flex flex-col rounded-[28px] bg-placa p-7 lg:rounded-none lg:bg-transparent lg:px-6 lg:py-2", primera ? "lg:pl-0" : "lg:border-l", oculta && "max-md:hidden")}>
      <p className={cn("h-5 text-[14px] font-medium text-jade", !p.destacado && "max-md:hidden")}>{p.destacado}</p>
      <h3 className="mt-1 text-[26px] leading-none font-semibold tracking-[-0.03em]">{p.nombre}</h3>
      <p className="mt-2.5 text-[15px] md:min-h-[2.8em] leading-snug text-pretty text-suave">{p.desc}</p>
      <p className="mt-5 flex items-baseline gap-1.5" aria-live="polite">
        <span className="text-[38px] leading-none font-semibold tracking-[-0.045em] tabular-nums">{quetzales(anual ? p.anual : p.mes)}</span>
        <span className="text-[15px] text-suave">{anual ? "al año" : "al mes"}</span>
      </p>
      <p className="mt-2 text-[15px]">
        {p.desde ? "Desde " : ""}
        {quetzales(p.instalacion)} <span className="text-suave">para empezar</span>
      </p>
      <Button asChild variant={p.destacado ? "default" : "secondary"} className="mt-6 w-fit">
        {armable ? (
          <a href={`armar/?plan=${p.id}`}>Elegir {p.nombre}</a>
        ) : (
          <a href={waHref("Hola, me interesa el plan Firma: una página diseñada a la medida para mi negocio.") ?? "#contacto"} target="_blank" rel="noopener">
            Cotizar
          </a>
        )}
      </Button>
      <ul className="mt-7 grid gap-2.5 text-[15px] leading-snug">
        {p.puntos.map((x) => (
          <Fragment key={x}>
            <li className="flex gap-2.5">
              <Check className="mt-[3px] size-4 shrink-0 text-jade" strokeWidth={2.4} aria-hidden="true" />
              {x}
            </li>
          </Fragment>
        ))}
      </ul>
      {p.tarjeta && (
        <div className="mt-auto pt-8">
          <Asoma acabado={p.tarjeta} className="max-md:max-w-sm" />
        </div>
      )}
    </article>
  )
}
