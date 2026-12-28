import { valoresDe, type Producto } from "@/tienda/util"

/** Las ocasiones de la tienda, sacadas de la ficha de cada prenda. Primero las que tienen más. */
export function porOcasion(productos: Producto[]) {
  const m = new Map<string, Producto[]>()
  for (const p of productos)
    for (const d of p.ficha ?? []) {
      if (!/^ocasi[oó]n/i.test(d.t.trim())) continue
      for (const o of valoresDe(d)) m.set(o, [...(m.get(o) ?? []), p])
    }
  return [...m].map(([nombre, prendas]) => ({ nombre, prendas })).sort((a, b) => b.prendas.length - a.prendas.length)
}
