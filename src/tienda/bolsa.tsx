import { lazy, Suspense, useEffect, useId, useState, type FormEvent, type ReactNode } from "react"
import { ArrowLeft, Check, Copy, ShoppingBag, Trash2 } from "lucide-react"

import type { Pago } from "@/armar/tipos"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { useTienda } from "./estado"
import { Foto } from "./foto"
import { Enlace } from "./marco"
import { Cantidad } from "./producto"
import { dinero, enlaceWa, fotosDe } from "./util"

const PAGO: Record<Pago, [string, string]> = {
  efectivo: ["Efectivo al recibir", "Paga cuando tengas el pedido en la mano."],
  transferencia: ["Transferencia", "Te mandamos los datos por WhatsApp."],
  tarjeta: ["Tarjeta", "Te mandamos un enlace de pago por WhatsApp."],
}

/** Solo en los ejemplos: cómo se ve cobrar con tarjeta dentro de la página. Las tiendas de verdad no lo cargan. */
const HojaPago = lazy(() => import("@/componentes/pago").then((m) => ({ default: m.HojaPago })))
const PAGO_MUESTRA: [string, string] = ["Tarjeta de crédito o débito", "Paga aquí mismo, de una vez o en cuotas."]

type Paso = "bolsa" | "datos" | "pago" | "listo"

export function Bolsa() {
  const t = useTienda()
  const { sitio, lineas, unidades, total, envio, envioPendiente, faltaEnvio, bolsa, setBolsa, origen } = t
  const [paso, setPaso] = useState<Paso>("bolsa")
  const [mensaje, setMensaje] = useState("")
  const muestra = origen.tipo === "demo"
  const acepta = sitio.pagos?.length ? sitio.pagos : (["efectivo"] as Pago[])
  const pagos = muestra ? [...acepta].sort((a, b) => Number(b === "tarjeta") - Number(a === "tarjeta")) : acepta
  const conEnvio = sitio.domicilio !== false
  const conRecoger = sitio.recoger !== false || !conEnvio
  const [d, setD] = useState({ nombre: "", entrega: conEnvio ? "envio" : "recoger", direccion: "", pago: pagos[0], nota: "" })
  const [mal, setMal] = useState<Record<string, string>>({})
  const paga = total + (d.entrega === "envio" ? envio : 0)
  const porConfirmar = d.entrega === "envio" && envioPendiente
  const conTarjeta = muestra && d.pago === "tarjeta"

  useEffect(() => {
    if (bolsa) setPaso("bolsa")
  }, [bolsa])

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    const falta: Record<string, string> = {}
    if (d.nombre.trim().length < 2) falta.nombre = "Escribe tu nombre para apartar el pedido."
    if (d.entrega === "envio" && d.direccion.trim().length < 6) falta.direccion = "Escribe la dirección de entrega."
    setMal(falta)
    const primero = Object.keys(falta)[0]
    if (primero) {
      ;(e.currentTarget as HTMLFormElement).querySelector<HTMLElement>(`[name="${primero}"]`)?.focus()
      return
    }
    const texto = [
      `Hola, quiero hacer este pedido en ${sitio.nombre}:`,
      "",
      ...lineas.map((l) => `${l.n} x ${l.p.nombre}${l.detalle ? ` (${l.detalle})` : ""}: ${dinero(l.precio * l.n)}`),
      "",
      `Productos: ${dinero(total)}`,
      ...(d.entrega === "envio" ? [`Envío: ${porConfirmar ? "por confirmar" : envio ? dinero(envio) : "gratis"}`] : []),
      `Total: ${dinero(paga)}${porConfirmar ? " más el envío" : ""}`,
      "",
      `Nombre: ${d.nombre.trim()}`,
      d.entrega === "envio" ? `Entrega: envío a ${d.direccion.trim()}` : "Entrega: paso a recogerlo",
      conTarjeta ? "Pago: con tarjeta, ya aprobado" : `Pago: ${PAGO[d.pago][0].toLowerCase()}`,
      ...(d.nota.trim() ? [`Nota: ${d.nota.trim()}`] : []),
    ].join("\n")
    setMensaje(texto)
    if (conTarjeta) return setPaso("pago")
    if (sitio.whatsapp && origen.tipo !== "editor") window.open(enlaceWa(sitio.whatsapp, texto), "_blank", "noopener")
    setPaso("listo")
  }

  const titulo = paso === "bolsa" ? "Tu bolsa" : paso === "datos" ? "Entrega y pago" : paso === "pago" ? "Pago con tarjeta" : sitio.whatsapp ? "Tu pedido está listo" : "Así llega el pedido"

  return (
    <Sheet open={bolsa} onOpenChange={setBolsa}>
      <SheetContent className="w-full gap-0 border-0 p-0 sm:max-w-[440px] [&>button:last-child]:top-4 [&>button:last-child]:right-3.5 [&>button:last-child]:grid [&>button:last-child]:size-10 [&>button:last-child]:place-items-center">
        <header className="flex h-[72px] shrink-0 items-center gap-1 px-5">
          {(paso === "datos" || paso === "pago") && (
            <button type="button" onClick={() => setPaso(paso === "pago" ? "datos" : "bolsa")} aria-label={paso === "pago" ? "Volver a la entrega" : "Volver a la bolsa"} className="-ml-3 grid size-11 place-items-center rounded-boton hover:bg-placa">
              <ArrowLeft className="size-5" />
            </button>
          )}
          <SheetTitle className="text-[24px] tracking-[-0.02em]">{titulo}</SheetTitle>
          <SheetDescription className="sr-only">Revisa los productos, elige cómo recibirlos y envía el pedido por WhatsApp.</SheetDescription>
        </header>

        {paso === "bolsa" &&
          (lineas.length === 0 ? (
            <div className="grid flex-1 place-content-center justify-items-center gap-3 px-8 pb-24 text-center">
              <ShoppingBag className="size-11 text-suave" strokeWidth={1.2} />
              <p className="text-[19px] font-semibold">Tu bolsa está vacía</p>
              <p className="text-suave">Lo que agregues queda guardado en este dispositivo.</p>
              <Enlace a={{ v: "todo" }} className="mt-3 h-11 rounded-boton bg-boton px-6 font-medium text-sobre">
                Ver productos
              </Enlace>
            </div>
          ) : (
            <>
              {conEnvio && !!sitio.envio && !!sitio.envioGratis && (
                <div className="mx-5 rounded-campo bg-placa px-4 py-3 text-[14px]" role="status">
                  {faltaEnvio > 0 ? (
                    <>
                      Te faltan <b className="font-semibold">{dinero(faltaEnvio)}</b> para el envío gratis.
                    </>
                  ) : (
                    <span className="flex items-center gap-2 font-medium">
                      <Check className="size-4" /> Ya tienes envío gratis.
                    </span>
                  )}
                  <span className="mt-2 block h-1 overflow-hidden rounded-full bg-linea">
                    <span className="block h-full rounded-full bg-texto transition-[width] duration-500" style={{ width: `${Math.min(100, (total / sitio.envioGratis) * 100)}%` }} />
                  </span>
                </div>
              )}
              <ul className="flex-1 overflow-y-auto px-5">
                {lineas.map((l) => (
                  <li key={l.clave} data-producto className="flex gap-4 border-b py-5 last:border-0">
                    <Enlace a={{ v: "producto", id: l.id }} aria-label={`Ver ${l.p.nombre}`} className="size-[84px] shrink-0 overflow-hidden rounded-campo bg-placa">
                      <Foto id={fotosDe(l.p, l.color)[0]} alt="" widths={[168, 252]} sizes="84px" className="funde size-full" />
                    </Enlace>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-3">
                        <p className="leading-snug font-semibold">{l.p.nombre}</p>
                        <p className="shrink-0 font-medium tabular-nums">{dinero(l.precio * l.n)}</p>
                      </div>
                      {l.detalle && <p className="mt-0.5 text-[14px] text-suave">{l.detalle}</p>}
                      <div className="mt-2.5 flex items-center justify-between">
                        <Cantidad chica n={l.n} setN={(n) => t.cambiar(l.clave, n)} tope={l.tope} />
                        <button type="button" onClick={() => t.cambiar(l.clave, 0)} aria-label={`Quitar ${l.p.nombre}`} className="grid size-10 place-items-center rounded-boton text-suave hover:bg-placa hover:text-texto">
                          <Trash2 className="size-[18px]" strokeWidth={1.7} />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <footer className="border-t px-5 pt-4 pb-[calc(18px+env(safe-area-inset-bottom))]">
                <Suma t={`${unidades} ${unidades === 1 ? "producto" : "productos"}`} v={dinero(total)} fuerte />
                <button type="button" onClick={() => setPaso("datos")} className="mt-4 h-13 w-full rounded-boton bg-boton font-medium text-sobre transition hover:opacity-90">
                  Continuar
                </button>
              </footer>
            </>
          ))}

        {paso === "datos" && (
          <form onSubmit={enviar} noValidate className="flex min-h-0 flex-1 flex-col">
            <div className="grid flex-1 content-start gap-7 overflow-y-auto px-5 pt-1 pb-8">
              {conEnvio && conRecoger && (
                <fieldset>
                  <legend className="font-semibold">Cómo lo recibes</legend>
                  <div className="mt-3 grid grid-cols-2 gap-1 rounded-boton bg-placa p-1">
                    {[
                      ["envio", "Envío"],
                      ["recoger", "Recoger"],
                    ].map(([v, e]) => (
                      <label key={v} className="cursor-pointer">
                        <input type="radio" name="entrega" value={v} checked={d.entrega === v} onChange={() => setD({ ...d, entrega: v })} className="peer sr-only" />
                        <span className="grid h-10 place-items-center rounded-boton text-[15px] font-medium text-suave transition peer-checked:bg-tarjeta peer-checked:text-texto peer-checked:shadow-sm peer-focus-visible:outline-3 peer-focus-visible:outline-enlace">{e}</span>
                      </label>
                    ))}
                  </div>
                  {d.entrega === "recoger" && sitio.direccion && <p className="mt-3 text-[15px] text-suave">Lo recoges en {sitio.direccion}.</p>}
                </fieldset>
              )}
              <Campo etiqueta="Tu nombre" error={mal.nombre}>
                {(p) => <input {...p} name="nombre" autoComplete="name" value={d.nombre} onChange={(e) => setD({ ...d, nombre: e.target.value })} />}
              </Campo>
              {d.entrega === "envio" && (
                <Campo etiqueta="Dirección de entrega" error={mal.direccion}>
                  {(p) => <textarea {...p} rows={2} name="direccion" autoComplete="street-address" placeholder="Calle, número, zona y municipio" value={d.direccion} onChange={(e) => setD({ ...d, direccion: e.target.value })} />}
                </Campo>
              )}
              <fieldset>
                <legend className="font-semibold">Cómo pagas</legend>
                <div className="mt-3 grid gap-2.5">
                  {pagos.map((v) => (
                    <label key={v} className="cursor-pointer">
                      <input type="radio" name="pago" value={v} checked={d.pago === v} onChange={() => setD({ ...d, pago: v })} className="peer sr-only" />
                      <span className="block rounded-campo px-4 py-3 inset-ring inset-ring-linea transition peer-checked:inset-ring-2 peer-checked:inset-ring-texto peer-focus-visible:outline-3 peer-focus-visible:outline-enlace">
                        <span className="block font-medium">{(muestra && v === "tarjeta" ? PAGO_MUESTRA : PAGO[v])[0]}</span>
                        <span className="block text-[14px] text-suave">{(muestra && v === "tarjeta" ? PAGO_MUESTRA : PAGO[v])[1]}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <Campo etiqueta="Nota para la tienda (opcional)">
                {(p) => <input {...p} name="nota" value={d.nota} placeholder="Horario de entrega, factura, regalo..." onChange={(e) => setD({ ...d, nota: e.target.value })} />}
              </Campo>
            </div>
            <footer className="grid gap-1.5 border-t px-5 pt-4 pb-[calc(18px+env(safe-area-inset-bottom))]">
              <Suma t="Productos" v={dinero(total)} />
              {d.entrega === "envio" && <Suma t="Envío" v={porConfirmar ? "Te lo confirman" : envio ? dinero(envio) : "Gratis"} />}
              <Suma t="Total" v={dinero(paga)} fuerte />
              <button type="submit" className="mt-3 h-13 w-full rounded-boton bg-boton font-medium text-sobre transition hover:opacity-90">
                {conTarjeta ? "Continuar al pago" : "Enviar pedido por WhatsApp"}
              </button>
            </footer>
          </form>
        )}

        {paso === "pago" && (
          <div className="flex-1 overflow-y-auto px-5 pt-3 pb-10">
            <Suspense fallback={null}>
              <HojaPago
                tono="tienda"
                marca="Tarjeta de prueba"
                articulo={unidades === 1 ? lineas[0].p.nombre : `${unidades} productos`}
                detalle={sitio.nombre}
                precio={paga}
                className="mx-auto"
                final={
                  <button type="button" onClick={() => setPaso("listo")} className="h-11 rounded-boton bg-boton px-6 font-medium text-sobre">
                    Ver cómo llega el pedido
                  </button>
                }
              />
            </Suspense>
          </div>
        )}
        {paso === "listo" && <Listo mensaje={mensaje} pagado={conTarjeta} />}
      </SheetContent>
    </Sheet>
  )
}

function Listo({ mensaje, pagado }: { mensaje: string; pagado: boolean }) {
  const { sitio, vaciar, setBolsa, avisar } = useTienda()
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto px-5 pb-6">
        <p className="text-suave">
          {pagado ? "Así le llega a la tienda, ya pagado. Los pagos con tarjeta se agregan con una cotización aparte." : sitio.whatsapp ? "Se abrió WhatsApp con el pedido escrito. Envíalo para que la tienda lo confirme." : "En tu tienda, este botón abre WhatsApp con el pedido escrito y listo para enviar a tu número."}
        </p>
        <p className="mt-5 rounded-[20px] rounded-br-md bg-[#d9fdd3] px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap text-[#111b21]">{mensaje}</p>
      </div>
      <footer className="grid gap-2.5 border-t px-5 pt-4 pb-[calc(18px+env(safe-area-inset-bottom))]">
        {sitio.whatsapp ? (
          <a href={enlaceWa(sitio.whatsapp, mensaje)} target="_blank" rel="noopener" className="grid h-13 place-items-center rounded-boton bg-boton font-medium text-sobre">
            Abrir WhatsApp otra vez
          </a>
        ) : (
          <button
            type="button"
            onClick={() =>
              navigator.clipboard.writeText(mensaje).then(
                () => avisar("Mensaje copiado"),
                () => avisar("No se pudo copiar")
              )
            }
            className="inline-flex h-13 items-center justify-center gap-2 rounded-boton bg-boton font-medium text-sobre"
          >
            <Copy className="size-4" />
            Copiar el mensaje
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            vaciar()
            setBolsa(false)
          }}
          className="h-12 rounded-boton bg-placa font-medium"
        >
          Vaciar la bolsa y seguir viendo
        </button>
      </footer>
    </div>
  )
}

const Suma = ({ t, v, fuerte }: { t: string; v: string; fuerte?: boolean }) => (
  <p className={cn("flex justify-between tabular-nums", fuerte ? "text-[19px] font-semibold tracking-[-0.015em]" : "text-[15px] text-suave")}>
    <span>{t}</span>
    <span>{v}</span>
  </p>
)

type PropsCampo = { id: string; className: string; "aria-invalid": boolean; "aria-describedby"?: string }
function Campo({ etiqueta, error, children }: { etiqueta: string; error?: string; children: (p: PropsCampo) => ReactNode }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {etiqueta}
      </label>
      {children({
        id,
        className: cn("mt-2.5 block w-full resize-none rounded-campo bg-transparent px-4 py-3 text-[17px] inset-ring outline-none placeholder:text-suave/70 focus:inset-ring-2 focus:inset-ring-enlace", error ? "inset-ring-error" : "inset-ring-linea"),
        "aria-invalid": !!error,
        "aria-describedby": error ? `${id}-e` : undefined,
      })}
      {error && (
        <p id={`${id}-e`} className="mt-2 text-[14px] text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
