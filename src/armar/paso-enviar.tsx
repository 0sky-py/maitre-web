import { useEffect, useId, useMemo, useState } from "react"
import { AlertCircle, CreditCard, Check, Copy, ExternalLink, Loader2, Send, Upload, UserRound } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { nombrePlan, planes, quetzales, type Plan } from "@/data"
import { MARCA } from "@/lib/marca"
import { waHref } from "@/lib/whatsapp"
import { cn } from "@/lib/utils"
import { pedirPublicacion, urlBorrador, urlPublica } from "@/nube/api"
import { hayNube } from "@/nube/cliente"
import { loQueFalta } from "@/nube/revisar"
import { Bloque } from "./campos"
import { tieneFotosPropias, urlCompartir, urlLocal } from "./enlace"
import { esTienda, infoDe, palabras } from "./plantillas"
import type { DatosPlantilla, Guardado, Sitio } from "./tipos"

type Props = {
  sitio: Sitio
  datos: DatosPlantilla | null
  id: string
  cambiar: (fn: (s: Sitio) => Sitio) => void
  irA: (paso: number) => void
  menuEditado: boolean
  /** La página en la cuenta, si ya se guardó allá. */
  ficha: Guardado["nube"]
  conCuenta: boolean
  nubeLista: boolean
  puedePublicar: boolean
  publicar: () => void
  publicando: boolean
}

const MAX_LINK = 3000

/** Los planes que sirven para cada tipo de negocio, y el que toca según lo que se armó. */
const planesDe = (s: Sitio) => planes.filter((p) => p.id !== "Firma" && p.id !== "Max" && !(esTienda(s) && p.id === "Presencia"))
export function planDe(s: Sitio): Plan["id"] {
  if (s.plan && planesDe(s).some((p) => p.id === s.plan)) return s.plan as Plan["id"]
  return esTienda(s) ? (s.catalogo ? "Reservas" : "Pedidos") : infoDe(s.plantilla).plan
}

export function PasoEnviar({ sitio, datos, id, cambiar, irA, menuEditado, ficha, conCuenta, nubeLista, puedePublicar, publicar, publicando }: Props) {
  const info = infoDe(sitio.plantilla)
  const w = palabras(sitio)
  const tienda = esTienda(sitio)
  const plan = planDe(sitio)
  const [largoEnlace, setEnlace] = useState("")
  // Con cuenta, el enlace es corto y lleva las fotos. Sin cuenta, la página viaja dentro del enlace.
  const enlace = ficha ? urlBorrador(sitio, ficha.id) : largoEnlace
  const publicada = ficha?.estado === "publicado"
  const falta = loQueFalta(sitio, menuEditado)

  // El enlace de la vista previa se arma de antemano para que el botón de WhatsApp abra al primer toque.
  useEffect(() => {
    let vivo = true
    const t = window.setTimeout(() => {
      urlCompartir(sitio).then((u) => vivo && setEnlace(u))
    }, 250)
    return () => {
      vivo = false
      window.clearTimeout(t)
    }
  }, [sitio])

  const total = sitio.menu.reduce((a, c) => a + c.items.length, 0)
  const paleta = datos?.paletas.find((p) => p.id === sitio.paleta)?.nombre
  const fotosPropias = !ficha && tieneFotosPropias(sitio)
  const tel = sitio.whatsapp.length === 8 ? `${sitio.whatsapp.slice(0, 4)} ${sitio.whatsapp.slice(4)}` : sitio.whatsapp

  const mensaje = useMemo(() => {
    const largo = enlace.length > MAX_LINK
    return [
      publicada ? `Hola, hice cambios en la página de mi ${w.negocio} y quiero que los publiquen.` : `Hola, armé la página de mi ${w.negocio} en ${MARCA} y quiero publicarla.`,
      "",
      `${tienda ? "Tienda" : "Restaurante"}: ${sitio.nombre.trim()}`,
      `Plantilla: ${info.nombre}${paleta ? ` (${paleta})` : ""}`,
      `Plan: ${nombrePlan(plan)}`,
      `Dominio: ${sitio.dominio || "Todavía no lo elijo"}`,
      sitio.whatsapp ? `WhatsApp ${w.del}: ${tel}` : null,
      "",
      enlace && !largo ? `Vista previa: ${enlace}` : "Te paso el enlace de la vista previa en el siguiente mensaje.",
      fotosPropias ? "Las fotos que subí te las mando por aquí." : null,
    ]
      .filter((l) => l !== null)
      .join("\n")
  }, [sitio, enlace, info.nombre, paleta, plan, fotosPropias, tel, publicada, w, tienda])

  const faltaNombre = !sitio.nombre.trim()
  const href = waHref(mensaje)

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlace)
      toast("Enlace copiado", { description: "Pégalo en WhatsApp o donde quieras compartirlo." })
    } catch {
      toast("No se pudo copiar el enlace")
    }
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {publicada && (
        <Bloque
          titulo="Tu página está publicada"
          ayuda={
            puedePublicar
              ? "Lo que cambies aquí queda como borrador hasta que lo publiques."
              : "Lo que cambies aquí queda como borrador. Cuando termines, avísanos y lo publicamos; cuenta como uno de los cambios de tu plan."
          }
        >
          <div className="flex flex-wrap gap-3">
            {puedePublicar && (
              <Button size="lg" onClick={publicar} disabled={publicando}>
                {publicando ? <Loader2 className="animate-spin" /> : <Upload />}
                Publicar cambios
              </Button>
            )}
            {ficha?.direccion && (
              <Button asChild size="lg" variant="secondary">
                <a href={urlPublica(ficha.direccion)} target="_blank" rel="noopener">
                  Ver la página publicada
                  <ExternalLink />
                </a>
              </Button>
            )}
          </div>
        </Bloque>
      )}

      {!conCuenta && hayNube() && (
        <Bloque titulo="Guárdala en tu cuenta" ayuda="Así la abres desde cualquier celular o computadora, con tus fotos, y no se pierde si borras los datos del navegador. Es gratis.">
          <Button asChild size="lg" variant="secondary" className="justify-self-start">
            <a href={`../cuenta/?crear=1&volver=${encodeURIComponent(id)}`}>
              <UserRound />
              Crear mi cuenta
            </a>
          </Button>
        </Bloque>
      )}

      {!publicada && (
        <Bloque titulo="Plan">
          <div role="radiogroup" aria-label="Plan" className={cn("grid gap-3", tienda ? "sm:grid-cols-2" : "md:grid-cols-3")}>
            {planesDe(sitio).map((p) => (
              <TarjetaPlan
                key={p.id}
                plan={p}
                sugerido={p.id === info.plan}
                elegido={plan === p.id}
                // En una tienda, la bolsa de compras va con el plan Pedidos.
                elegir={() => cambiar((s) => ({ ...s, plan: p.id, ...(esTienda(s) ? { catalogo: p.id !== "Pedidos" } : {}) }))}
              />
            ))}
          </div>
          <p className="text-[15px] leading-snug text-pretty text-muted-foreground">
            {tienda && plan !== "Pedidos" && "Con Catálogo tu tienda no lleva bolsa: tus clientes te preguntan por cada producto. "}
            Precios en quetzales. La mensualidad incluye dominio, hosting, certificado de seguridad, soporte por WhatsApp y los cambios de tu plan.
          </p>
        </Bloque>
      )}

      <Bloque titulo="Resumen">
        <dl className="grid gap-x-4 gap-y-3 text-[15px] sm:grid-cols-[130px_minmax(0,1fr)]">
          <Fila t={tienda ? "Tienda" : "Restaurante"} v={sitio.nombre.trim() || <Falta irA={() => irA(1)}>Falta el nombre</Falta>} />
          <Fila t="Plantilla" v={`${info.nombre}${paleta ? `, ${paleta}` : ""}`} />
          <Fila t={w.paso} v={`${total} ${total === 1 ? w.item : w.items} en ${sitio.menu.length} ${sitio.menu.length === 1 ? w.seccion : w.secciones}`} />
          <Fila t="WhatsApp" v={sitio.whatsapp ? `+${sitio.whatsapp.length === 8 ? "502 " : ""}${tel}` : <Falta irA={() => irA(3)}>Agrégalo para recibir {tienda ? "pedidos" : "reservas y pedidos"}</Falta>} />
          <Fila t="Dominio" v={sitio.dominio || <Falta irA={() => irA(4)}>Todavía no lo eliges</Falta>} />
        </dl>
        {falta.length > 0 && (
          <div className="grid gap-2 border-t pt-5 text-[15px]">
            <p className="font-medium">Antes de publicarla</p>
            <ul className="grid gap-1.5">
              {falta.map((f) => (
                <li key={f.texto}>
                  <Falta irA={() => irA(f.paso)}>{f.texto}</Falta>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Bloque>

      <div className="grid gap-3">
        {!puedePublicar && (
          <Button asChild size="lg" className="h-14" disabled={faltaNombre}>
            <a
              href={faltaNombre ? undefined : (href ?? "#")}
              target="_blank"
              rel="noopener"
              aria-disabled={faltaNombre}
              onClick={(e) => {
                if (faltaNombre) {
                  e.preventDefault()
                  toast(`Falta el nombre ${w.del}`, { description: `Escríbelo en el paso Tu ${w.negocio}.` })
                  irA(1)
                  return
                }
                if (ficha) void pedirPublicacion(ficha.id).catch(() => {})
                else if (enlace.length > MAX_LINK) void copiar()
              }}
            >
              <Send />
              {publicada ? "Pedir que publiquen mis cambios" : "Enviar por WhatsApp"}
            </a>
          </Button>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <Button asChild variant="secondary" size="lg" className="bg-card hover:bg-secondary">
            <a href={urlLocal(sitio, id)} target="_blank" rel="noopener">
              {publicada ? "Ver el borrador" : "Ver mi página"}
              <ExternalLink />
            </a>
          </Button>
          <Button variant="secondary" size="lg" onClick={copiar} disabled={!enlace} className="bg-card hover:bg-secondary">
            <Copy />
            Copiar enlace
          </Button>
        </div>
        {conCuenta && !nubeLista && (
          <p className="flex items-center gap-2 text-[15px] text-muted-foreground" role="status">
            <Loader2 className="size-4 animate-spin" />
            Guardando los últimos cambios en tu cuenta
          </p>
        )}
        {enlace.length > MAX_LINK && (
          <p className="text-[15px] leading-snug text-muted-foreground">
            Tu {w.lista} es largo, así que el enlace se copia al tocar Enviar: pégalo en el chat después del mensaje.{!conCuenta && hayNube() && " Con una cuenta, el enlace es corto."}
          </p>
        )}
        {fotosPropias && (
          <p className="text-[15px] leading-snug text-muted-foreground">El enlace para compartir lleva las fotos de ejemplo. Si creas tu cuenta, lleva las tuyas; si no, nos las mandas por WhatsApp.</p>
        )}
      </div>

      {!publicada && (
        <Bloque titulo="Qué sigue">
          <ol className="grid gap-3.5 text-[15px] leading-snug">
            {[
              "Te escribimos por WhatsApp para revisar tu página y resolver dudas.",
              "Registramos tu dominio a tu nombre y conectamos la página.",
              "Cuando la apruebas, la publicamos. Puedes seguir cambiándola desde tu cuenta.",
            ].map((t, i) => (
              <li key={t} className="flex gap-3.5">
                <span className="w-4 shrink-0 text-[21px] leading-none font-semibold text-jade">{i + 1}</span>
                <span className="pt-0.5">{t}</span>
              </li>
            ))}
          </ol>
        </Bloque>
      )}
    </div>
  )
}

function TarjetaPlan({ plan: p, sugerido, elegido, elegir }: { plan: Plan; sugerido: boolean; elegido: boolean; elegir: () => void }) {
  const detalleId = useId()
  return (
    <div className={cn("relative grid content-start gap-3 rounded-2xl bg-muted p-5 transition has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50", elegido && "shadow-[inset_0_0_0_2px_var(--foreground)]")}>
      <button type="button" role="radio" aria-checked={elegido} aria-describedby={detalleId} onClick={elegir} className="grid gap-1 text-left outline-none after:absolute after:inset-0 after:rounded-2xl after:content-['']">
        <span className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[19px] font-semibold tracking-[-0.02em]">{p.nombre}</span>
          {sugerido && <span className="text-[13px] font-medium text-jade">Para esta plantilla</span>}
        </span>
        <span className="text-[17px] font-medium tabular-nums">{quetzales(p.mes)} al mes</span>
        <span className="text-[14px] leading-snug text-muted-foreground">
          más {quetzales(p.instalacion)} para empezar, o {quetzales(p.anual)} por el año
        </span>
      </button>
      <ul id={detalleId} className="grid gap-1.5 border-t pt-3.5 text-[14px] leading-snug">
        {p.puntos.map((f) => (
          <li key={f} className="flex gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-jade" strokeWidth={2.4} aria-hidden="true" />
            {f}
          </li>
        ))}
        {p.tarjeta && (
          <li className="flex gap-2">
            <CreditCard className="mt-0.5 size-4 shrink-0 text-jade" strokeWidth={2} aria-hidden="true" />
            Pagos con tarjeta, con cotización aparte
          </li>
        )}
      </ul>
    </div>
  )
}

function Fila({ t, v }: { t: string; v: React.ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground max-sm:-mb-2">{t}</dt>
      <dd className="font-medium break-words">{v}</dd>
    </>
  )
}

function Falta({ children, irA }: { children: React.ReactNode; irA: () => void }) {
  return (
    <button type="button" onClick={irA} className="inline-flex items-center gap-1.5 text-left font-medium text-amber-700 underline-offset-4 hover:underline">
      <AlertCircle className="size-4 shrink-0" />
      <span>{children}</span>
    </button>
  )
}
