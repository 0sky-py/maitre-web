import { useEffect, useId, useMemo, useState } from "react"
import { AlertCircle, Check, Copy, ExternalLink, Send } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { plans } from "@/data"
import { waHref } from "@/lib/whatsapp"
import { cn } from "@/lib/utils"
import { Bloque } from "./campos"
import { tieneFotosPropias, urlCompartir, urlLocal } from "./enlace"
import { infoDe } from "./plantillas"
import type { DatosPlantilla, Sitio } from "./tipos"

type Props = { sitio: Sitio; datos: DatosPlantilla | null; id: string; cambiar: (fn: (s: Sitio) => Sitio) => void; irA: (paso: number) => void }

const PLANES = plans.filter((p) => !p.premium)
const MAX_LINK = 3000

/** Los textos de los planes están de "usted" en la página de Maître; aquí se leen de "tú". */
const aTu = (t: string) =>
  t
    .replace(/\bsus\b/g, "tus")
    .replace(/\bsu\b/g, "tu")
    .replace(/\bSus\b/g, "Tus")
    .replace(/\bSu\b/g, "Tu")

export function PasoEnviar({ sitio, datos, id, cambiar, irA }: Props) {
  const info = infoDe(sitio.plantilla)
  const plan = sitio.plan || info.plan
  const [enlace, setEnlace] = useState("")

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
  const fotosPropias = tieneFotosPropias(sitio)
  const tel = sitio.whatsapp.length === 8 ? `${sitio.whatsapp.slice(0, 4)} ${sitio.whatsapp.slice(4)}` : sitio.whatsapp

  const mensaje = useMemo(() => {
    const largo = enlace.length > MAX_LINK
    return [
      "Hola, armé la página de mi restaurante en Maître y quiero publicarla.",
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
  }, [sitio, enlace, info.nombre, paleta, plan, fotosPropias, tel])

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

      <Bloque titulo="Resumen">
        <dl className="grid gap-3 text-sm sm:grid-cols-[150px_minmax(0,1fr)]">
          <Fila t="Restaurante" v={sitio.nombre.trim() || <Falta irA={() => irA(1)}>Falta el nombre</Falta>} />
          <Fila t="Estilo" v={`${info.nombre}${paleta ? `, colores ${paleta}` : ""}`} />
          <Fila t="Menú" v={`${platos} ${platos === 1 ? "plato" : "platos"} en ${sitio.menu.length} ${sitio.menu.length === 1 ? "sección" : "secciones"}`} />
          <Fila t="WhatsApp" v={sitio.whatsapp ? `+${sitio.whatsapp.length === 8 ? "502 " : ""}${tel}` : <Falta irA={() => irA(3)}>Agrégalo para recibir reservas y pedidos</Falta>} />
          <Fila t="Dominio" v={sitio.dominio || <Falta irA={() => irA(4)}>Todavía no lo eliges</Falta>} />
        </dl>
      </Bloque>

      <div className="grid gap-3">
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
              } else if (enlace.length > MAX_LINK) {
                void copiar()
              }
            }}
          >
            <Send />
            Enviar a Maître por WhatsApp
          </a>
        </Button>
        <div className="grid gap-3 sm:grid-cols-2">
          <Button asChild variant="outline" size="lg">
            <a href={urlLocal(sitio, id)} target="_blank" rel="noopener">
              Ver mi página
              <ExternalLink />
            </a>
          </Button>
          <Button variant="outline" size="lg" onClick={copiar} disabled={!enlace}>
            <Copy />
            Copiar enlace para compartir
          </Button>
        </div>
        {enlace.length > MAX_LINK && (
          <p className="text-sm text-muted-foreground">Tu menú es largo, así que el enlace se copia al tocar Enviar: pégalo en el chat después del mensaje.</p>
        )}
        {fotosPropias && (
          <p className="text-sm text-muted-foreground">
            Las fotos que subiste se guardan en este celular o computadora. El enlace para compartir lleva las fotos de ejemplo; las tuyas nos las mandas por WhatsApp.
          </p>
        )}
      </div>

      <Bloque titulo="Qué sigue">
        <ol className="grid gap-3 text-sm">
          {[
            "Te escribimos por WhatsApp para revisar tu página y resolver dudas.",
            "Registramos tu dominio a nombre de tu restaurante y conectamos la página.",
            "Cuando la apruebas, la publicamos. Puedes seguir cambiándola desde Mis páginas.",
          ].map((t, i) => (
            <li key={t} className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{i + 1}</span>
              <span className="pt-0.5">{t}</span>
            </li>
          ))}
        </ol>
      </Bloque>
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
        <span className="text-sm text-muted-foreground">de instalación, más {p.monthly} al mes</span>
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
