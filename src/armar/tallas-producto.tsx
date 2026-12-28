import { Plus, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { tallasDe } from "@/tienda/util"
import type { Grupo, Opcion, PlantillaId, Plato } from "./tipos"

const LETRAS = ["XS a XL", ["XS", "S", "M", "L", "XL"]] as const
const GRANDES = ["S a XXL", ["S", "M", "L", "XL", "XXL"]] as const
const PANTALON = ["26 a 36", ["26", "28", "30", "32", "34", "36"]] as const
const DAMA = ["35 a 40", ["35", "36", "37", "38", "39", "40"]] as const
const CABALLERO = ["38 a 44", ["38", "39", "40", "41", "42", "43", "44"]] as const
const TRAJE = ["Traje 36 a 44", ["36", "38", "40", "42", "44"]] as const
const NINOS = ["Niños 2 a 12", ["2", "4", "6", "8", "10", "12"]] as const
const BEBE = ["Bebé", ["0-3 m", "3-6 m", "6-12 m", "12-18 m", "18-24 m"]] as const

/** Juegos de tallas que se ponen de un toque. Primero los que más usa cada tipo de tienda. */
const JUEGOS: Partial<Record<PlantillaId, readonly (readonly [string, readonly string[]])[]>> = {
  lino: [LETRAS, GRANDES, PANTALON, DAMA, CABALLERO, NINOS, BEBE],
  lona: [CABALLERO, DAMA, GRANDES, LETRAS, PANTALON],
  seda: [LETRAS, GRANDES, TRAJE, DAMA],
}

const numero = (t: string) => {
  const n = t.replace(/\D/g, "").slice(0, 5)
  return n === "" ? undefined : Number(n)
}

/** Tallas del producto con las unidades de cada una. Son un grupo de opciones que se llama "Talla". */
export function TallasProducto({ p, plantilla, editar }: { p: Plato; plantilla: PlantillaId; editar: (c: Partial<Plato>) => void }) {
  const g = tallasDe(p)
  const juegos = JUEGOS[plantilla] ?? JUEGOS.lino!
  const poner = (opciones: Opcion[]) => {
    const nuevo: Grupo = { nombre: g?.nombre ?? "Talla", opciones }
    editar({ grupos: g ? p.grupos!.map((x) => (x === g ? nuevo : x)) : [nuevo, ...(p.grupos ?? [])] })
  }
  const una = (k: number, c: Partial<Opcion>) => poner(g!.opciones.map((o, j) => (j === k ? { ...o, ...c } : o)))
  const contadas = g?.opciones.filter((o) => o.quedan !== undefined) ?? []
  const total = contadas.reduce((a, o) => a + o.quedan!, 0)

  return (
    <section className="grid gap-3 border-t pt-6">
      <div className="grid gap-1">
        <h3 className="text-[17px] font-semibold">Tallas</h3>
        <p className="text-[14px] leading-snug text-pretty text-muted-foreground">
          {g ? "Escribe cuántas hay de cada una: 0 la muestra agotada, y vacío no lleva la cuenta." : "Elige las que manejas y luego quita las que no tengas."}
        </p>
      </div>
      {!g ? (
        <div className="flex flex-wrap gap-2">
          {juegos.map(([nombre, lista]) => (
            <Button key={nombre} type="button" variant="secondary" size="sm" onClick={() => poner(lista.map((x) => ({ nombre: x })))}>
              {nombre}
            </Button>
          ))}
          <Button type="button" variant="ghost" size="sm" onClick={() => poner([{ nombre: "" }])}>
            <Plus />
            Escribirlas
          </Button>
        </div>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {g.opciones.map((o, k) => (
              <li key={k} className="flex items-center rounded-2xl bg-muted p-1.5 pl-1">
                <input
                  aria-label={`Talla ${k + 1}`}
                  value={o.nombre}
                  maxLength={12}
                  placeholder="M"
                  className="h-10 w-0 min-w-0 flex-1 rounded-xl bg-transparent px-2.5 font-semibold outline-none focus:bg-background focus:ring-2 focus:ring-foreground"
                  onChange={(e) => una(k, { nombre: e.target.value })}
                />
                <input
                  aria-label={`Unidades en talla ${o.nombre || k + 1}`}
                  inputMode="numeric"
                  value={o.quedan ?? ""}
                  placeholder="-"
                  className="h-10 w-13 rounded-xl border border-input bg-background px-1 text-center tabular-nums outline-none focus:border-foreground focus:ring-1 focus:ring-foreground"
                  onChange={(e) => una(k, { quedan: numero(e.target.value) })}
                />
                <button type="button" aria-label={`Quitar la talla ${o.nombre || k + 1}`} onClick={() => (g.opciones.length > 1 ? poner(g.opciones.filter((_, j) => j !== k)) : editar({ grupos: p.grupos!.filter((x) => x !== g) }))} className="grid h-10 w-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-foreground">
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
            {g.opciones.length < 16 && (
              <Button type="button" variant="secondary" size="sm" onClick={() => poner([...g.opciones, { nombre: "" }])}>
                <Plus />
                Otra talla
              </Button>
            )}
            <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={() => editar({ grupos: p.grupos!.filter((x) => x !== g) })}>
              Quitar todas
            </Button>
            {contadas.length > 0 && (
              <p className="ml-auto text-[14px] text-muted-foreground" role="status">
                {total === 1 ? "1 unidad en total" : `${total} unidades en total`}
              </p>
            )}
          </div>
        </>
      )}
    </section>
  )
}
