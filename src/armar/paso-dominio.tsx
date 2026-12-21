import { useEffect, useRef, useState } from "react"
import { Check, ExternalLink, Loader2, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Bloque, Campo } from "./campos"
import { PRECIOS_GT, nombreDominio, revisarCom, urlRegistroGt, valido, type Estado } from "./dominios"
import type { Sitio } from "./tipos"

type Props = { sitio: Sitio; cambiar: (fn: (s: Sitio) => Sitio) => void }

const sinTerminacion = (d: string) => d.replace(/\.(com\.gt|gt|com)$/, "")

export function PasoDominio({ sitio, cambiar }: Props) {
  const elegido = sitio.dominio ?? ""
  const [texto, setTexto] = useState(() => (elegido ? sinTerminacion(elegido) : nombreDominio(sitio.nombre)))
  const [buscado, setBuscado] = useState("")
  const [com, setCom] = useState<Estado>("cargando")
  const [propio, setPropio] = useState(() => !!elegido && !/\.(com\.gt|gt|com)$/.test(elegido))
  const control = useRef<AbortController | null>(null)

  const buscar = (valor = texto) => {
    const n = nombreDominio(valor)
    setTexto(n)
    if (!valido(n)) return
    setBuscado(n)
    setCom("cargando")
    control.current?.abort()
    control.current = new AbortController()
    revisarCom(n, control.current.signal).then((e) => {
      if (!control.current?.signal.aborted) setCom(e)
    })
  }

  // Al llegar al paso, busca el nombre del restaurante de una vez.
  useEffect(() => {
    if (texto && valido(nombreDominio(texto))) buscar(texto)
    return () => control.current?.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const elegir = (d: string) => {
    setPropio(false)
    cambiar((s) => ({ ...s, dominio: s.dominio === d ? "" : d }))
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <Bloque>
        <form
          className="grid gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            buscar()
          }}
        >
          <label htmlFor="dominio" className="text-sm font-medium">
            Nombre para tu dominio
          </label>
          <div className="flex gap-2">
            <Input
              id="dominio"
              value={texto}
              maxLength={40}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="turestaurante"
              onChange={(e) => setTexto(e.target.value.toLowerCase().replace(/\s+/g, ""))}
            />
            <Button type="submit" size="lg">
              <Search />
              Buscar
            </Button>
          </div>
          <p className="text-[13px] leading-snug text-muted-foreground">Solo letras sin tilde, números y guiones. Corto y fácil de dictar por teléfono es mejor.</p>
        </form>

        {buscado && (
          <div role="radiogroup" aria-label="Dominios disponibles" className="grid gap-3">
            <Opcion
              dominio={`${buscado}.gt`}
              detalle={PRECIOS_GT.gt}
              estado="revisar"
              enlace={urlRegistroGt(`${buscado}.gt`)}
              elegido={elegido === `${buscado}.gt`}
              elegir={elegir}
            />
            <Opcion
              dominio={`${buscado}.com.gt`}
              detalle={PRECIOS_GT.comgt}
              estado="revisar"
              enlace={urlRegistroGt(`${buscado}.com.gt`)}
              elegido={elegido === `${buscado}.com.gt`}
              elegir={elegir}
            />
            <Opcion dominio={`${buscado}.com`} detalle="Dominio internacional" estado={com} elegido={elegido === `${buscado}.com`} elegir={elegir} />
          </div>
        )}
        <p className="text-sm text-muted-foreground">
          Los precios del .gt son los del registro oficial de Guatemala. Ese registro no deja consultarlo desde otras páginas, así que el botón abre su sitio con la respuesta. Tú eliges y nosotros lo registramos a nombre de tu restaurante, para que sea tuyo.
        </p>
      </Bloque>

      <Bloque>
        <label className="flex items-center gap-3 text-sm font-medium">
          <input
            type="checkbox"
            className="size-5 accent-[var(--primary)]"
            checked={propio}
            onChange={(e) => {
              setPropio(e.target.checked)
              if (!e.target.checked) cambiar((s) => ({ ...s, dominio: "" }))
            }}
          />
          Ya tengo un dominio
        </label>
        {propio && (
          <Campo etiqueta="Tu dominio" ayuda="Lo conectamos a tu página; no tienes que comprar otro.">
            {(id) => (
              <Input
                id={id}
                value={elegido}
                autoCapitalize="none"
                spellCheck={false}
                placeholder="mirestaurante.com"
                onChange={(e) => cambiar((s) => ({ ...s, dominio: e.target.value.trim().toLowerCase() }))}
              />
            )}
          </Campo>
        )}
      </Bloque>
    </div>
  )
}

function Opcion({
  dominio,
  detalle,
  estado,
  enlace,
  elegido,
  elegir,
}: {
  dominio: string
  detalle: string
  estado: Estado
  enlace?: string
  elegido: boolean
  elegir: (d: string) => void
}) {
  const ocupado = estado === "ocupado"
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-card p-3 transition sm:flex-row sm:items-center sm:p-4",
        elegido && "border-primary ring-1 ring-primary",
        ocupado && "opacity-70"
      )}
    >
      <button
        type="button"
        role="radio"
        aria-checked={elegido}
        disabled={ocupado}
        onClick={() => elegir(dominio)}
        className="flex min-w-0 flex-1 items-center gap-3 text-left outline-none disabled:cursor-not-allowed"
      >
        <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border", elegido && "border-primary bg-primary text-primary-foreground")} aria-hidden="true">
          {elegido && <Check className="size-3.5" />}
        </span>
        <span className="min-w-0">
          <span className="block font-medium break-all">{dominio}</span>
          <span className="block text-sm text-muted-foreground">{detalle}</span>
        </span>
      </button>
      <span className="ml-8 flex shrink-0 items-center gap-2 sm:ml-0">
        {estado === "cargando" && (
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Revisando
          </span>
        )}
        {estado === "libre" && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">Libre</span>}
        {ocupado && <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">Ocupado</span>}
        {estado === "revisar" && enlace && (
          <Button asChild variant="outline" size="sm">
            <a href={enlace} target="_blank" rel="noopener">
              Ver si está libre
              <ExternalLink />
            </a>
          </Button>
        )}
        {estado === "revisar" && !enlace && <span className="text-sm text-muted-foreground">No se pudo revisar</span>}
      </span>
    </div>
  )
}
