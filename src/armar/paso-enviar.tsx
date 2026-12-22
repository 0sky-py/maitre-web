import { useEffect, useId, useMemo, useState } from "react"
import { AlertCircle, Check, Copy, ExternalLink, Loader2, Send, Upload, UserRound } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { plans } from "@/data"
import { waHref } from "@/lib/whatsapp"
import { cn } from "@/lib/utils"
import { pedirPublicacion, urlBorrador, urlPublica } from "@/nube/api"
import { hayNube } from "@/nube/cliente"
import { loQueFalta } from "@/nube/revisar"
import { Bloque } from "./campos"
import { tieneFotosPropias, urlCompartir, urlLocal } from "./enlace"
import { infoDe } from "./plantillas"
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

const PLANES = plans.filter((p) => !p.premium)
const MAX_LINK = 3000

/** Los textos de los planes están de "usted" en la página de Maître; aquí se leen de "tú". */
const aTu = (t: string) =>
  t
    .replace(/\bsus\b/g, "tus")
    .replace(/\bsu\b/g, "tu")
    .replace(/\bSus\b/g, "Tus")
    .replace(/\bSu\b/g, "Tu")

export function PasoEnviar({ sitio, datos, id, cambiar, irA, menuEditado, ficha, conCuenta, nubeLista, puedePublicar, publicar, publicando }: Props) {
  const info = infoDe(sitio.plantilla)
  const plan = sitio.plan || info.plan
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

  const platos = sitio.menu.reduce((a, c) => a + c.items.length, 0)
  const paleta = datos?.paletas.find((p) => p.id === sitio.paleta)?.nombre
  const fotosPropias = !ficha && tieneFotosPropias(sitio)
  const tel = sitio.whatsapp.length === 8 ? `${sitio.whatsapp.slice(0, 4)} ${sitio.whatsapp.slice(4)}` : sitio.whatsapp

  const mensaje = useMemo(() => {
    const largo = enlace.length > MAX_LINK
    return [
      publicada ? "Hola, hice cambios en la página de mi restaurante y quiero que los publiquen." : "Hola, armé la página de mi restaurante en Maître y quiero publicarla.",
      "",
      `Restaurante: ${sitio.nombre.trim()}`,
      `Estilo: ${info.nombre}${paleta ? ` (${paleta})` : ""}`,
      `Plan: ${plan}`,
      `Dominio: ${sitio.dominio || "Todavía no lo elijo"}`,
      sitio.whatsapp ? `WhatsApp del restaurante: ${tel}` : null,
      "",
      enlace && !largo ? `Vista previa: ${enlace}` : "Te paso el enlace de la vista previa en el siguiente mensaje.",
      fotosPropias ? "Las fotos que subí te las mando por aquí." : null,
    ]
      .filter((l) => l !== null)
      .join("\n")
  }, [sitio, enlace, info.nombre, paleta, plan, fotosPropias, tel, publicada])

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
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      {publicada && (
        <Bloque titulo="Tu página está publicada">
          <p className="text-sm text-muted-foreground">
            {puedePublicar
              ? "Lo que cambies aquí queda como borrador hasta que lo publiques."
              : "Lo que cambies aquí queda como borrador. Cuando termines, avísanos y lo publicamos; cuenta como uno de los cambios de menú de tu plan."}
          </p>
          <div className="flex flex-wrap gap-3">
            {puedePublicar && (
              <Button size="lg" onClick={publicar} disabled={publicando}>
                {publicando ? <Loader2 className="animate-spin" /> : <Upload />}
                Publicar cambios
              </Button>
            )}
            {ficha?.direccion && (
              <Button asChild size="lg" variant="outline">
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
        <Bloque titulo="Guárdala en tu cuenta">
          <p className="text-sm text-muted-foreground">
            Así la abres desde cualquier celular o computadora, con tus fotos, y no se pierde si borras los datos del navegador. Es gratis.
          </p>
          <Button asChild size="lg" variant="outline" className="justify-self-start">
            <a href={`../cuenta/?crear=1&volver=${encodeURIComponent(id)}`}>
              <UserRound />
              Crear mi cuenta
            </a>
          </Button>
        </Bloque>
      )}

      {!publicada && (
      <Bloque titulo="Plan">
        <div role="radiogroup" aria-label="Plan" className="grid gap-3 md:grid-cols-3">
          {PLANES.map((p) => (
            <TarjetaPlan
              key={p.name}
              plan={p}
              sugerido={p.name === info.plan}
              elegido={plan === p.name}
              elegir={() => cambiar((s) => ({ ...s, plan: p.name }))}
            />
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Precios en quetzales. La mensualidad incluye hosting, dominio, certificado de seguridad, soporte por WhatsApp y los cambios de menú de tu plan.
        </p>
      </Bloque>
      )}

      <Bloque titulo="Resumen">
        <dl className="grid gap-3 text-sm sm:grid-cols-[150px_minmax(0,1fr)]">
          <Fila t="Restaurante" v={sitio.nombre.trim() || <Falta irA={() => irA(1)}>Falta el nombre</Falta>} />
          <Fila t="Estilo" v={`${info.nombre}${paleta ? `, colores ${paleta}` : ""}`} />
          <Fila t="Menú" v={`${platos} ${platos === 1 ? "plato" : "platos"} en ${sitio.menu.length} ${sitio.menu.length === 1 ? "sección" : "secciones"}`} />
          <Fila t="WhatsApp" v={sitio.whatsapp ? `+${sitio.whatsapp.length === 8 ? "502 " : ""}${tel}` : <Falta irA={() => irA(3)}>Agrégalo para recibir reservas y pedidos</Falta>} />
          <Fila t="Dominio" v={sitio.dominio || <Falta irA={() => irA(4)}>Todavía no lo eliges</Falta>} />
        </dl>
        {falta.length > 0 && (
          <div className="grid gap-2 border-t pt-4 text-sm">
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
        <Button asChild size="lg" className="h-12 text-base" disabled={faltaNombre}>
          <a
            href={faltaNombre ? undefined : (href ?? "#")}
            target="_blank"
            rel="noopener"
            aria-disabled={faltaNombre}
            onClick={(e) => {
              if (faltaNombre) {
                e.preventDefault()
                toast("Falta el nombre del restaurante", { description: "Escríbelo en el paso Tu restaurante." })
                irA(1)
                return
              }
              if (ficha) void pedirPublicacion(ficha.id).catch(() => {})
              else if (enlace.length > MAX_LINK) void copiar()
            }}
          >
            <Send />
            {publicada ? "Pedir que publiquen mis cambios" : "Enviar a Maître por WhatsApp"}
          </a>
        </Button>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <Button asChild variant="outline" size="lg">
            <a href={urlLocal(sitio, id)} target="_blank" rel="noopener">
              {publicada ? "Ver el borrador" : "Ver mi página"}
              <ExternalLink />
            </a>
          </Button>
          <Button variant="outline" size="lg" onClick={copiar} disabled={!enlace}>
            <Copy />
            Copiar enlace para compartir
          </Button>
        </div>
        {conCuenta && !nubeLista && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
            <Loader2 className="size-4 animate-spin" />
            Guardando los últimos cambios en tu cuenta
          </p>
        )}
        {enlace.length > MAX_LINK && (
          <p className="text-sm text-muted-foreground">Tu menú es largo, así que el enlace se copia al tocar Enviar: pégalo en el chat después del mensaje.</p>
        )}
        {fotosPropias && (
          <p className="text-sm text-muted-foreground">
            El enlace para compartir lleva las fotos de ejemplo. Si creas tu cuenta, lleva las tuyas; si no, nos las mandas por WhatsApp.
          </p>
        )}
      </div>

      {!publicada && (
      <Bloque titulo="Qué sigue">
        <ol className="grid gap-3 text-sm">
          {[
            "Te escribimos por WhatsApp para revisar tu página y resolver dudas.",
            "Registramos tu dominio a nombre de tu restaurante y conectamos la página.",
            "Cuando la apruebas, la publicamos. Puedes seguir cambiándola desde tu cuenta.",
          ].map((t, i) => (
            <li key={t} className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{i + 1}</span>
              <span className="pt-0.5">{t}</span>
            </li>
          ))}
        </ol>
      </Bloque>
      )}
    </div>
  )
}

function TarjetaPlan({ plan: p, sugerido, elegido, elegir }: { plan: (typeof PLANES)[number]; sugerido: boolean; elegido: boolean; elegir: () => void }) {
  const detalleId = useId()
  return (
    <div
      className={cn(
        "relative grid content-start gap-3 rounded-xl border bg-card p-4 transition has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50",
        elegido ? "border-primary ring-1 ring-primary" : "hover:border-foreground/30"
      )}
    >
      <button
        type="button"
        role="radio"
        aria-checked={elegido}
        aria-describedby={detalleId}
        onClick={elegir}
        className="grid gap-1 text-left outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"
      >
        <span className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">{p.name}</span>
          {sugerido && <span className="rounded-full bg-brass/20 px-2 py-0.5 text-xs font-medium">Para este estilo</span>}
        </span>
        <span className="text-lg font-semibold tabular-nums">{p.price}</span>
        <span className="text-sm text-muted-foreground">de instalación, más {p.monthly} al mes{p.annual ? `, o ${p.annual} al año` : ""}</span>
      </button>
      <div id={detalleId} className="grid gap-3 border-t pt-3 text-sm">
        <p className="text-pretty text-muted-foreground">{aTu(p.desc)}</p>
        <ul className="grid gap-1.5">
          {p.features.map((f) => (
            <li key={f} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{aTu(f)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Fila({ t, v }: { t: string; v: React.ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{t}</dt>
      <dd className="font-medium break-words">{v}</dd>
    </>
  )
}

function Falta({ children, irA }: { children: React.ReactNode; irA: () => void }) {
  return (
    <button type="button" onClick={irA} className="inline-flex items-center gap-1.5 text-left font-medium text-amber-700 underline-offset-4 hover:underline">
      <AlertCircle className="size-4 shrink-0" />
      {children}
    </button>
  )
}
