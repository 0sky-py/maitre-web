import { useMemo, useState } from "react"
import { AlertTriangle, Check, CircleCheck, MessageCircle, Plus, Zap } from "lucide-react"

import type { Categoria } from "@/armar/tipos"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { useTienda } from "./estado"
import { Foto } from "./foto"
import { iconoDe } from "./iconos"
import { Enlace } from "./marco"
import { agotado, cuota, dinero, enlaceWa, sinTildes, type Producto } from "./util"

// Arma tu PC sale del catálogo: cada pieza se reconoce por el nombre de su categoría, y la ficha
// de cada producto dice si son compatibles ("Socket", "Memoria") y cuánta energía necesitan ("Consumo", "Potencia").

type Pieza = "procesador" | "placa" | "memoria" | "grafica" | "disco" | "gabinete" | "fuente" | "enfriamiento"
const PIEZAS: { id: Pieza; nombre: string; es: RegExp; opcional?: boolean }[] = [
  { id: "procesador", nombre: "Procesador", es: /procesador|cpu/ },
  { id: "placa", nombre: "Placa madre", es: /placa|tarjeta madre|motherboard/ },
  { id: "memoria", nombre: "Memoria", es: /memoria|\bram\b/ },
  { id: "grafica", nombre: "Tarjeta de video", es: /video|grafica|gpu/ },
  { id: "disco", nombre: "Almacenamiento", es: /almacen|disco|ssd/ },
  { id: "gabinete", nombre: "Gabinete", es: /gabinete|case|torre/ },
  { id: "fuente", nombre: "Fuente de poder", es: /fuente|poder/ },
  { id: "enfriamiento", nombre: "Enfriamiento", es: /enfria|cooler|ventila/, opcional: true },
]

const dato = (p: Producto | undefined, t: string) => p?.ficha?.find((d) => sinTildes(d.t) === t)?.v
const vatios = (p: Producto | undefined, t: string) => parseInt(dato(p, t)?.replace(/[.,](?=\d{3})/g, "") ?? "", 10) || 0

function usePiezas() {
  const { sitio } = useTienda()
  return useMemo(() => {
    const libres = new Set(sitio.menu.filter((c) => c.items.length))
    return PIEZAS.flatMap((z) => {
      const c = [...libres].find((x) => z.es.test(sinTildes(x.nombre)))
      if (!c) return []
      libres.delete(c)
      return [{ ...z, cat: c as Categoria, lista: c.items.map((i) => ({ ...i, cat: c.id })) as Producto[] }]
    })
  }, [sitio.menu])
}

export const useHayArma = () => usePiezas().length >= 4

type Eleccion = Partial<Record<Pieza, Producto>>

type Problema = { de: "socket" | "memoria" | "fuente"; texto: string }

/** Problemas entre las piezas, dichos en una línea. */
function revisar(e: Eleccion): Problema[] {
  const r: Problema[] = []
  const sp = dato(e.procesador, "socket")
  const sb = dato(e.placa, "socket")
  if (sp && sb && sp !== sb) r.push({ de: "socket", texto: `El procesador usa ${sp} y la placa ${sb}: no encajan.` })
  const mb = dato(e.placa, "memoria")
  const mm = dato(e.memoria, "memoria")
  if (mb && mm && mb !== mm) r.push({ de: "memoria", texto: `La placa usa memoria ${mb} y la que elegiste es ${mm}.` })
  const pot = vatios(e.fuente, "potencia")
  const pide = recomendada(e)
  if (pot && pide > pot) r.push({ de: "fuente", texto: `La fuente es de ${pot} W y para estas piezas recomendamos ${pide} W o más.` })
  return r
}

const consumo = (e: Eleccion) => Object.entries(e).reduce((a, [k, p]) => a + (k === "fuente" ? 0 : vatios(p, "consumo")), 0)
/** Fuente recomendada: el consumo más 40 %, redondeado a 50 W. */
const recomendada = (e: Eleccion) => (consumo(e) ? Math.ceil((consumo(e) * 1.4) / 50) * 50 : 0)

/** ¿Esta opción trae un problema que no estaba? */
function choca(e: Eleccion, z: Pieza, p: Producto) {
  const antes = revisar({ ...e, [z]: undefined }).map((x) => x.de)
  return revisar({ ...e, [z]: p }).find((x) => !antes.includes(x.de))?.texto
}

/** Bloque de la portada que invita a armar una PC, con una propuesta completa. */
export function ArmaResumen() {
  const piezas = usePiezas()
  if (piezas.length < 4) return null
  return (
    <section className="contenido py-10 md:py-14">
      <div className="grid overflow-hidden rounded-[28px] bg-placa lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="p-7 md:p-12">
          <h2 className="t-titulo text-balance">
            Arma tu PC. <span className="text-suave">Pieza por pieza.</span>
          </h2>
          <p className="mt-4 max-w-sm text-[17px] leading-snug text-suave">Elige cada componente y mira el total al momento. Si algo no es compatible, te avisamos antes de comprar.</p>
          <Enlace a={{ v: "arma" }} className="mt-7 h-12 rounded-full bg-boton px-7 font-medium text-sobre transition hover:opacity-90">
            Empezar
          </Enlace>
        </div>
        <ul className="grid grid-cols-4 gap-2 p-4 md:gap-3 md:p-6">
          {piezas.slice(0, 8).map((z) => {
            const p = z.lista.find((x) => x.foto)
            return (
              <li key={z.id}>
                <Enlace a={{ v: "arma" }} aria-label={`Elegir ${z.nombre.toLowerCase()}`} className="group relative block aspect-square w-full overflow-hidden rounded-2xl bg-tarjeta">
                  <Foto id={p?.foto} alt="" widths={[160, 320]} sizes="160px" className="size-full transition-transform duration-500 group-hover:scale-105" />
                </Enlace>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function ArmaTuPC() {
  const { sitio, agregarVarios, avisar, conBolsa } = useTienda()
  const piezas = usePiezas()
  const [e, setE] = useState<Eleccion>({})
  const [abierta, setAbierta] = useState<Pieza | null>(null)
  const elegidas = piezas.flatMap((z) => (e[z.id] ? [e[z.id]!] : []))
  const total = elegidas.reduce((a, p) => a + p.precio, 0)
  const problemas = revisar(e)
  const faltan = piezas.filter((z) => !z.opcional && !e[z.id])
  const pieza = piezas.find((z) => z.id === abierta)

  const cotizar = () => {
    const texto = [
      `Hola, quiero cotizar esta PC en ${sitio.nombre}:`,
      "",
      ...piezas.flatMap((z) => (e[z.id] ? [`${z.nombre}: ${e[z.id]!.nombre}, ${dinero(e[z.id]!.precio)}`] : [])),
      "",
      `Total: ${dinero(total)}`,
    ].join("\n")
    if (sitio.whatsapp) window.open(enlaceWa(sitio.whatsapp, texto), "_blank", "noopener")
    else avisar("En tu tienda, este botón manda la lista a tu WhatsApp")
  }

  return (
    <div className="contenido pt-9 pb-16 md:pt-14">
      <h1 className="text-[clamp(2.1rem,1.6rem+2.4vw,3.5rem)] leading-[1.05] font-semibold tracking-[-0.028em] text-balance">
        Arma tu PC. <span className="text-suave">Pieza por pieza.</span>
      </h1>
      <div className="mt-8 grid gap-8 lg:mt-11 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
        <ul className="grid gap-3">
          {piezas.map((z) => {
            const p = e[z.id]
            const I = iconoDe(z.cat.nombre)
            return (
              <li key={z.id}>
                <button type="button" onClick={() => setAbierta(z.id)} className="flex min-h-[92px] w-full items-center gap-4 rounded-3xl bg-placa p-3.5 text-left transition hover:bg-tarjeta md:gap-5">
                  <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-tarjeta">
                    {p ? <Foto id={p.foto} alt="" widths={[128, 192]} sizes="64px" className="funde size-16" /> : <I className="size-7 text-suave" strokeWidth={1.4} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] text-suave">
                      {z.nombre}
                      {z.opcional && " (opcional)"}
                    </span>
                    <span className="block truncate font-medium">{p ? p.nombre : "Sin elegir"}</span>
                  </span>
                  {p ? (
                    <span className="shrink-0 text-right">
                      <span className="block font-medium tabular-nums">{dinero(p.precio)}</span>
                      <span className="block text-[14px] text-enlace">Cambiar</span>
                    </span>
                  ) : (
                    <span className="mr-1 grid size-9 shrink-0 place-items-center rounded-full bg-boton text-sobre">
                      <Plus className="size-4" />
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>

        <aside aria-label="Resumen de tu PC" className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[28px] bg-placa p-6">
            <p className="text-[15px] text-suave">Total</p>
            <p className="mt-1 text-[36px] leading-none font-semibold tracking-[-0.03em] tabular-nums" role="status">
              {dinero(total)}
            </p>
            {!!sitio.cuotas && total >= 500 && (
              <p className="mt-2 text-[14px] text-suave">
                o {cuota(total, sitio.cuotas)} al mes en {sitio.cuotas} cuotas
              </p>
            )}
            <p className="mt-5 flex items-center gap-2.5 border-t pt-4 text-[15px]">
              <Zap className="size-4 text-suave" />
              {consumo(e) ? `Consumo aproximado: ${consumo(e)} W` : "Elige piezas para ver el consumo"}
            </p>
            <div aria-live="polite" className="mt-3 grid gap-2.5 text-[15px] leading-snug">
              {problemas.map((x) => (
                <p key={x.de} className="flex gap-2.5 text-oferta">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  {x.texto}
                </p>
              ))}
              {elegidas.length > 1 && !problemas.length && (
                <p className="flex gap-2.5">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-[#30b158]" />
                  Todo es compatible hasta ahora.
                </p>
              )}
              {elegidas.length > 0 && faltan.length > 0 && <p className="text-suave">Falta: {faltan.map((z) => z.nombre.toLowerCase()).join(", ")}.</p>}
            </div>
            {conBolsa && <button
              type="button"
              disabled={!elegidas.length || problemas.length > 0}
              onClick={() => agregarVarios(elegidas)}
              className="mt-6 h-13 w-full rounded-full bg-boton font-medium text-sobre transition hover:opacity-90 disabled:bg-linea disabled:text-suave"
            >
              Agregar todo a la bolsa
            </button>}
            <button type="button" disabled={!elegidas.length} onClick={cotizar} className="mt-2 flex h-12 w-full items-center justify-center gap-2 font-medium text-enlace hover:underline disabled:text-suave disabled:no-underline">
              <MessageCircle className="size-[18px]" />
              Pedir cotización
            </button>
          </div>
        </aside>
      </div>

      <Sheet open={!!pieza} onOpenChange={(v) => !v && setAbierta(null)}>
        <SheetContent className="w-full gap-0 border-0 p-0 sm:max-w-[460px]">
          {pieza && (
            <>
              <header className="px-5 pt-5 pb-4">
                <SheetTitle className="text-[24px] tracking-[-0.02em]">{pieza.nombre}</SheetTitle>
                <SheetDescription>Primero, lo que va con lo que ya elegiste.</SheetDescription>
              </header>
              <ul className="flex-1 overflow-y-auto px-5 pb-8">
                {pieza.lista
                  .map((p) => ({ p, no: agotado(p) ? "Agotado" : choca(e, pieza.id, p) }))
                  .sort((a, b) => Number(!!a.no) - Number(!!b.no))
                  .map(({ p, no }) => {
                    const si = e[pieza.id]?.id === p.id
                    return (
                      <li key={p.id} className="border-b last:border-0">
                        <button
                          type="button"
                          disabled={agotado(p)}
                          aria-pressed={si}
                          onClick={() => {
                            setE({ ...e, [pieza.id]: si ? undefined : p })
                            setAbierta(null)
                          }}
                          className="flex w-full items-center gap-4 py-4 text-left disabled:opacity-50"
                        >
                          <span className="shrink-0 overflow-hidden rounded-2xl bg-placa">
                            <Foto id={p.foto} alt="" widths={[144, 216]} sizes="72px" className={cn("funde size-[72px]", no && "opacity-60")} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block leading-snug font-medium">{p.nombre}</span>
                            <span className="mt-0.5 block text-[14px] leading-snug text-suave">
                              {p.ficha
                                ?.slice(0, 3)
                                .map((d) => d.v)
                                .join(", ")}
                            </span>
                            {no && <span className="mt-1 block text-[14px] leading-snug text-oferta">{no}</span>}
                          </span>
                          <span className="shrink-0 text-right font-medium tabular-nums">
                            {dinero(p.precio)}
                            {si && (
                              <span className="mt-1 flex items-center justify-end gap-1 text-[13px] text-enlace">
                                <Check className="size-3.5" /> Elegida
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    )
                  })}
              </ul>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
