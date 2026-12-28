import { useId, useMemo, useState } from "react"
import { CalendarDays } from "lucide-react"

import type { Dia } from "@/armar/tipos"
import { cn } from "@/lib/utils"
import { useTienda } from "@/tienda/estado"
import { enlaceWa, type Producto } from "@/tienda/util"
import { Hoja } from "./hoja"

const minutos = (t = "0:0") => {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}
const formato = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("es-GT", { timeZone: "UTC", ...o })
const CORTO = formato({ weekday: "short" })
const LARGO = formato({ weekday: "long", day: "numeric", month: "long" })
const hora12 = (h: number) => `${h % 12 || 12} ${h % 24 < 12 ? "a. m." : "p. m."}`

type Fecha = { f: Date; horas: number[] }

/** Los próximos días que abre la tienda, con una cita cada hora. Guatemala siempre está a 6 horas de UTC. */
function proximas(horario: Dia[], cuantas = 7): Fecha[] {
  const aqui = new Date(Date.now() - 6 * 3600e3)
  const ahora = aqui.getUTCHours() * 60 + aqui.getUTCMinutes()
  const fechas: Fecha[] = []
  for (let k = 0; k < 21 && fechas.length < cuantas; k++) {
    const f = new Date(Date.UTC(aqui.getUTCFullYear(), aqui.getUTCMonth(), aqui.getUTCDate() + k))
    const d = horario[(f.getUTCDay() + 6) % 7]
    if (!d || d.c || !d.a || !d.z) continue
    const abre = Math.ceil(minutos(d.a) / 60)
    const cierra = minutos(d.z) <= minutos(d.a) ? 24 : Math.floor(minutos(d.z) / 60)
    // Para hoy se deja una hora de margen: alguien tiene que leer el mensaje y confirmar.
    const horas = Array.from({ length: Math.max(0, cierra - abre) }, (_, i) => abre + i).filter((h) => k > 0 || h * 60 >= ahora + 60)
    if (horas.length) fechas.push({ f, horas })
  }
  return fechas
}

/** Se elige el día y la hora, y la cita se pide por WhatsApp. Los favoritos van en el mensaje. */
export function Cita({ p, className }: { p?: Producto; className?: string }) {
  const { sitio, productos, favoritos, avisar } = useTienda()
  const fechas = useMemo(() => proximas(sitio.horario), [sitio.horario])
  const [cual, setCual] = useState(0)
  const [elegida, setElegida] = useState<number>()
  const [falta, setFalta] = useState(false)
  const id = useId()
  if (!fechas.length) return null
  const { f, horas } = fechas[Math.min(cual, fechas.length - 1)]
  const hora = elegida !== undefined && horas.includes(elegida) ? elegida : undefined
  const prendas = p ? [p] : productos.filter((x) => favoritos.includes(x.id)).slice(0, 8)
  const pedir = () => {
    if (hora === undefined) return setFalta(true)
    if (!sitio.whatsapp) return avisar("En tu tienda, este botón abre tu WhatsApp con la cita ya escrita")
    const texto = `Hola, quiero una prueba el ${LARGO.format(f).replace(",", "")} a la${hora % 12 === 1 ? "" : "s"} ${hora12(hora)}`
    const lista = prendas.length ? `\n\nMe gustaría probarme:\n${prendas.map((x) => `- ${x.nombre}`).join("\n")}` : ""
    window.open(enlaceWa(sitio.whatsapp, texto + lista), "_blank", "noopener")
  }
  return (
    <div className={className}>
      <fieldset>
        <legend className="text-[15px]">Día</legend>
        <div className="mt-2 grid grid-cols-7 gap-1.5">
          {fechas.map((x, i) => (
            <label key={+x.f} title={LARGO.format(x.f)} className="talla cita-dia h-17 cursor-pointer">
              <input type="radio" name={`${id}-dia`} checked={fechas[cual] === x} onChange={() => setCual(i)} aria-label={LARGO.format(x.f)} className="absolute inset-0 cursor-pointer opacity-0" />
              <span aria-hidden="true" className="grid justify-items-center gap-0.5 leading-none">
                <span className="text-[13px] opacity-75">{CORTO.format(x.f).replace(".", "")}</span>
                <span className="text-[22px]">{x.f.getUTCDate()}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-6">
        <legend className={cn("text-[15px]", falta && hora === undefined && "font-medium text-error")} role={falta && hora === undefined ? "alert" : undefined}>
          {falta && hora === undefined ? "Elige la hora." : "Hora"}
        </legend>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {horas.map((h) => (
            <label key={h} className="talla h-11 cursor-pointer px-3.5 text-[15px]">
              <input type="radio" name={`${id}-hora`} checked={hora === h} onChange={() => (setElegida(h), setFalta(false))} className="absolute inset-0 cursor-pointer opacity-0" />
              {hora12(h)}
            </label>
          ))}
        </div>
      </fieldset>
      <button type="button" onClick={pedir} className="accion mt-7 flex h-14 w-full items-center justify-center rounded-boton bg-boton px-6 text-[17px] font-medium text-sobre transition hover:opacity-90">
        Pedir la cita por WhatsApp
      </button>
      <p className="mt-3 text-center text-[15px] text-pretty text-suave">
        {p ? `El mensaje ya dice cuál quieres probarte: ${p.nombre}.` : prendas.length ? `En el mensaje van tus favoritos: ${prendas.map((x) => x.nombre).join(", ")}.` : "Marca con el corazón lo que quieras probarte y va en el mensaje."}
      </p>
    </div>
  )
}

/** En la página de cada prenda. */
export function BotonCita({ p, className }: { p: Producto; className?: string }) {
  return (
    <Hoja
      titulo="Agenda tu prueba"
      className={cn("flex h-12 w-full items-center justify-center gap-2 text-[16px] hover:underline hover:underline-offset-4", className)}
      boton={
        <>
          <CalendarDays className="size-[18px]" strokeWidth={1.7} />
          Probármelo en la tienda
        </>
      }
    >
      <Cita p={p} className="mt-6" />
    </Hoja>
  )
}
