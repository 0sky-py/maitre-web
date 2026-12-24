import { useEffect, useId, useRef, useState } from "react"
import { AlertCircle, Check, Loader2, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Bloque, Campo } from "./campos"
import { nombreDominio, revisarCom, revisarGt, valido, type Resultado } from "./dominios"
import { palabras } from "./plantillas"
import type { Sitio } from "./tipos"

type Props = { sitio: Sitio; cambiar: (fn: (s: Sitio) => Sitio) => void }

const sinTerminacion = (d: string) => d.replace(/\.(com\.gt|gt|com)$/, "")
const CARGANDO: Resultado = { estado: "cargando" }

export function PasoDominio({ sitio, cambiar }: Props) {
  const elegido = sitio.dominio ?? ""
  const w = palabras(sitio)
  const [texto, setTexto] = useState(() => (elegido ? sinTerminacion(elegido) : nombreDominio(sitio.nombre)))
  const [buscado, setBuscado] = useState("")
  const [estados, setEstados] = useState<Record<string, Resultado>>({})
  const [aviso, setAviso] = useState("")
  const [propio, setPropio] = useState(() => !!elegido && !/\.(com\.gt|gt|com)$/.test(elegido))
  const actual = useRef("")

  const buscar = (valor = texto) => {
    const n = nombreDominio(valor)
    setTexto(n)
    if (!valido(n)) return
    actual.current = n
    setBuscado(n)
    setAviso("")
    const dominios = [`${n}.gt`, `${n}.com.gt`, `${n}.com`]
    setEstados(Object.fromEntries(dominios.map((d) => [d, CARGANDO])))
    const poner = (d: string) => (r: Resultado) => {
      if (actual.current === n) setEstados((e) => ({ ...e, [d]: r }))
    }
    revisarGt(`${n}.gt`).then(poner(`${n}.gt`))
    revisarGt(`${n}.com.gt`).then(poner(`${n}.com.gt`))
    revisarCom(n).then(poner(`${n}.com`))
  }

  // Al llegar al paso, busca de una vez el dominio elegido o el nombre del negocio.
  useEffect(() => {
    if (texto && valido(nombreDominio(texto))) buscar(texto)
    return () => {
      actual.current = ""
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Si el dominio que habías elegido resulta ocupado, se quita y se avisa.
  useEffect(() => {
    if (elegido && estados[elegido]?.estado === "ocupado") {
      setAviso(`${elegido} ya está ocupado. Elige otra opción o prueba con otro nombre.`)
      cambiar((s) => ({ ...s, dominio: "" }))
    }
  }, [elegido, estados, cambiar])

  const elegir = (d: string) => {
    setPropio(false)
    setAviso("")
    cambiar((s) => ({ ...s, dominio: s.dominio === d ? "" : d }))
  }

  const gt = buscado ? [estados[`${buscado}.gt`], estados[`${buscado}.com.gt`]] : []
  const revisando = gt.some((r) => r?.estado === "cargando")
  // Un "ocupado" del DNS es seguro; lo que se aclara es un "parece libre" o un "sin confirmar".
  const sinRegistro = !revisando && gt.some((r) => r?.estado === "parece-libre" || r?.estado === "revisar")

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <Bloque>
        <form
          className="grid gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            buscar()
          }}
        >
          <label htmlFor="dominio" className="text-[15px] font-medium">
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
              placeholder={w.dominio}
              onChange={(e) => setTexto(e.target.value.toLowerCase().replace(/\s+/g, ""))}
            />
            <Button type="submit" size="lg" className="px-5">
              <Search />
              Buscar
            </Button>
          </div>
          <p className="text-[14px] leading-snug text-muted-foreground">Solo letras sin tilde, números y guiones. Corto y fácil de dictar por teléfono es mejor.</p>
        </form>

        {buscado && (
          <div role="radiogroup" aria-label="Dominios" aria-busy={revisando} className="grid gap-3">
            <Opcion dominio={`${buscado}.gt`} detalle="Dominio de Guatemala" r={estados[`${buscado}.gt`]} elegido={elegido === `${buscado}.gt`} elegir={elegir} />
            <Opcion dominio={`${buscado}.com.gt`} detalle="Dominio de Guatemala" r={estados[`${buscado}.com.gt`]} elegido={elegido === `${buscado}.com.gt`} elegir={elegir} />
            <Opcion dominio={`${buscado}.com`} detalle="Dominio internacional" r={estados[`${buscado}.com`]} elegido={elegido === `${buscado}.com`} elegir={elegir} />
          </div>
        )}
        {aviso && (
          <p role="status" className="flex gap-2 text-sm font-medium text-amber-800">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {aviso}
          </p>
        )}
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {sinRegistro
            ? "El registro de Guatemala no respondió en este momento, así que esa revisión es rápida: lo confirmamos antes de registrar tu dominio. "
            : "Los .gt se revisan en el registro oficial de Guatemala. "}
          El dominio va incluido en tu mensualidad: lo registramos a tu nombre, para que sea tuyo.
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
                placeholder={`${w.dominio}.com`}
                onChange={(e) => cambiar((s) => ({ ...s, dominio: e.target.value.trim().toLowerCase() }))}
              />
            )}
          </Campo>
        )}
      </Bloque>
    </div>
  )
}

const ETIQUETA: Record<Resultado["estado"], string> = {
  cargando: "Revisando",
  libre: "Libre",
  "parece-libre": "Parece libre",
  ocupado: "Ocupado",
  revisar: "Sin confirmar",
}

function Opcion({ dominio, detalle, r = CARGANDO, elegido, elegir }: { dominio: string; detalle: string; r?: Resultado; elegido: boolean; elegir: (d: string) => void }) {
  const estadoId = useId()
  const ocupado = r.estado === "ocupado"
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-2xl bg-muted p-4 transition sm:flex-row sm:items-center",
        elegido && "shadow-[inset_0_0_0_2px_var(--foreground)]",
        ocupado && "opacity-70"
      )}
    >
      <button
        type="button"
        role="radio"
        aria-checked={elegido}
        aria-describedby={estadoId}
        disabled={ocupado}
        onClick={() => elegir(dominio)}
        className="flex min-w-0 flex-1 items-center gap-3 text-left outline-none disabled:cursor-not-allowed"
      >
        <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border border-input bg-background", elegido && "border-foreground bg-foreground text-background")} aria-hidden="true">
          {elegido && <Check className="size-3.5" />}
        </span>
        <span className="min-w-0">
          <span className={cn("block font-medium break-all", ocupado && "line-through decoration-muted-foreground/60")}>{dominio}</span>
          <span className="block text-sm text-muted-foreground">{detalle}</span>
        </span>
      </button>
      <span id={estadoId} className="ml-8 flex shrink-0 items-center sm:ml-0">
        {r.estado === "cargando" ? (
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Revisando
          </span>
        ) : (
          <span
            className={cn(
              "rounded-full px-3 py-1 text-[13px] font-medium",
              r.estado === "libre" && "bg-emerald-100 text-emerald-800",
              r.estado === "parece-libre" && "bg-emerald-50 text-emerald-800 shadow-[inset_0_0_0_1px_#a7dcc4]",
              ocupado && "bg-secondary text-muted-foreground",
              r.estado === "revisar" && "bg-amber-100 text-amber-900"
            )}
          >
            {ETIQUETA[r.estado]}
          </span>
        )}
      </span>
    </div>
  )
}
