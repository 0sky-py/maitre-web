import { useId, useMemo, useState, useSyncExternalStore } from "react"
import { Ruler } from "lucide-react"

import type { Guia, Opcion } from "@/armar/tipos"
import { cn } from "@/lib/utils"
import { useTienda } from "@/tienda/estado"
import { hayTalla, tallasDe, type Producto } from "@/tienda/util"
import { Hoja } from "./hoja"

// ---------------------------------------------------------------- Mi talla

// La talla que la persona elige se recuerda: una para ropa (S, M, 32) y otra para calzado (40, 41).
type Clase = "letra" | "numero"
export const claseDe = (t: string): Clase => (/^\d/.test(t) ? "numero" : "letra")
const CLAVE = "mi-talla"
const oyentes = new Set<() => void>()
let mia: Partial<Record<Clase, string>> = (() => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? "{}") as Partial<Record<Clase, string>>
  } catch {
    return {}
  }
})()

export function guardarTalla(t: string | undefined, clase: Clase = t ? claseDe(t) : "letra") {
  mia = { ...mia, [clase]: t }
  try {
    localStorage.setItem(CLAVE, JSON.stringify(mia))
  } catch {
    /* sin almacenamiento: dura lo que la visita */
  }
  oyentes.forEach((f) => f())
}
export const useMiTalla = () =>
  useSyncExternalStore(
    (f) => {
      oyentes.add(f)
      return () => oyentes.delete(f)
    },
    () => mia
  )

/** Mi talla en un producto, si la tiene y no está agotada. */
export function miTallaEn(p: Producto, m: typeof mia): string | undefined {
  return tallasDe(p)?.opciones.find((o) => hayTalla(o) && o.nombre === m[claseDe(o.nombre)])?.nombre
}

/** Las opciones del producto con la talla elegida puesta en su lugar. */
export const conTalla = (p: Producto, talla: string) => p.grupos?.map((g) => (g === tallasDe(p) ? talla : (g.opciones.find(hayTalla) ?? g.opciones[0]).nombre))

// ---------------------------------------------------------------- Botones de talla

/** Las tallas de un producto para elegir una. Las agotadas se ven tachadas y no se pueden elegir. */
export function Tallas({ opciones, valor, onCambio, nombre, className }: { opciones: Opcion[]; valor?: string; onCambio: (t: string) => void; nombre: string; className?: string }) {
  const id = useId()
  return (
    <div role="radiogroup" aria-label={nombre} className="flex flex-wrap gap-2">
      {opciones.map((o) => {
        const hay = hayTalla(o)
        return (
          <label key={o.nombre} data-agotada={!hay} title={hay ? undefined : "Agotada"} className={cn("talla h-12 min-w-13 px-3.5 text-[16px]", hay && "cursor-pointer", className)}>
            <input type="radio" name={id} value={o.nombre} checked={valor === o.nombre} disabled={!hay} onChange={() => onCambio(o.nombre)} className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-default" />
            {o.nombre}
            {!hay && <span className="sr-only">, agotada</span>}
          </label>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------- Guía de tallas

/** La tabla que trae las tallas de este producto va primero. */
function ordenadas(guias: Guia[], tallas: string[]) {
  const n = (g: Guia) => g.filas.slice(1).filter((f) => tallas.includes(f[0])).length
  return [...guias].sort((a, b) => n(b) - n(a))
}

export function GuiaTallas({ p, className }: { p?: Producto; className?: string }) {
  const { sitio } = useTienda()
  const guias = useMemo(() => ordenadas(sitio.guias ?? [], p ? (tallasDe(p)?.opciones.map((o) => o.nombre) ?? []) : []), [sitio.guias, p])
  const [k, setK] = useState(0)
  if (!guias.length) return null
  const g = guias[Math.min(k, guias.length - 1)]
  return (
    <Hoja
      titulo="Guía de tallas"
      alAbrir={() => setK(0)}
      className={cn("inline-flex min-h-11 items-center gap-2 text-[15px] underline decoration-current/35 underline-offset-4 hover:decoration-current", className)}
      boton={
        <>
          <Ruler className="size-4" strokeWidth={1.7} />
          Guía de tallas
        </>
      }
    >
      {guias.length > 1 && (
        <div role="group" aria-label="Tipo de prenda" className="mt-5 flex flex-wrap gap-2">
          {guias.map((x, i) => (
            <button key={x.nombre + i} type="button" aria-pressed={x === g} onClick={() => setK(i)} className="talla h-10 px-4 text-[15px]">
              {x.nombre}
            </button>
          ))}
        </div>
      )}
      <div className="-mx-6 mt-5 overflow-x-auto px-6 md:mx-0 md:px-0" tabIndex={0} role="region" aria-label={`Medidas de ${g.nombre.toLowerCase()}`}>
        <table className="w-full min-w-[22rem] text-left text-[15px] tabular-nums">
          <thead>
            <tr className="border-b">
              {g.filas[0].map((c, i) => (
                <th key={i} scope="col" className="py-3 pr-4 font-medium text-suave">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {g.filas.slice(1).map((f, i) => (
              <tr key={i} className="border-b last:border-0">
                {f.map((c, j) =>
                  j === 0 ? (
                    <th key={j} scope="row" className="py-3 pr-4 font-semibold">
                      {c}
                    </th>
                  ) : (
                    <td key={j} className="py-3 pr-4">
                      {c}
                    </td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Hoja>
  )
}
