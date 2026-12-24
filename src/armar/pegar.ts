import type { Categoria, Plato } from "./tipos"

// Pegar una lista copiada de Excel o de Google Sheets: cada fila es un producto.

export type FilaPegada = { nombre: string; precio: number; antes?: number; marca?: string; desc?: string; quedan?: number; categoria?: string }

type Columna = keyof FilaPegada
const COLUMNAS: [Columna, RegExp][] = [
  ["antes", /(precio )?(antes|anterior|normal|lista|regular)/],
  ["precio", /precio|pvp|valor|total/],
  ["nombre", /nombre|producto|articulo|plato|item/],
  ["marca", /marca|fabricante/],
  ["quedan", /existencia|stock|cantidad|inventario|unidades/],
  ["desc", /descripcion|detalle|caracteristica/],
  ["categoria", /categoria|seccion|linea|tipo|familia/],
]

const sinTildes = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()

/** "Q1,299.00", "1.299,00" o "1299" */
export function numero(t: string): number {
  let s = t.replace(/[^\d.,]/g, "")
  if (!s) return NaN
  const punto = s.lastIndexOf(".")
  const coma = s.lastIndexOf(",")
  const dec = Math.max(punto, coma)
  // El último separador es decimal solo si le siguen una o dos cifras.
  if (dec >= 0 && s.length - dec - 1 <= 2) s = s.slice(0, dec).replace(/[.,]/g, "") + "." + s.slice(dec + 1)
  else s = s.replace(/[.,]/g, "")
  const n = Number(s)
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN
}

/** Parte el texto en celdas. Excel separa con tabuladores; un CSV, con punto y coma o con comas. */
function celdas(texto: string): string[][] {
  const lineas = texto.replace(/\r/g, "").split("\n").filter((l) => l.trim())
  const sep = lineas.some((l) => l.includes("\t")) ? "\t" : lineas.some((l) => l.includes(";")) ? ";" : ","
  return lineas.map((l) => {
    const r: string[] = []
    let x = ""
    let comillas = false
    for (let i = 0; i < l.length; i++) {
      const c = l[i]
      if (c === '"') {
        if (comillas && l[i + 1] === '"') {
          x += '"'
          i++
        } else comillas = !comillas
      } else if (c === sep && !comillas) {
        r.push(x.trim())
        x = ""
      } else x += c
    }
    r.push(x.trim())
    return r
  })
}

export function leerLista(texto: string): { filas: FilaPegada[]; ignoradas: number; columnas: Columna[] } {
  const t = celdas(texto)
  if (!t.length) return { filas: [], ignoradas: 0, columnas: [] }
  // Si la primera fila trae títulos, dicen qué hay en cada columna.
  const cab = t[0].map((c) => COLUMNAS.find(([, re]) => re.test(sinTildes(c)))?.[0])
  const conTitulos = cab.includes("nombre") || (cab.includes("precio") && !t[0].some((c) => /\d/.test(c)))
  let mapa: (Columna | undefined)[]
  if (conTitulos) {
    const vistas = new Set<Columna>()
    mapa = cab.map((c) => (c && !vistas.has(c) ? (vistas.add(c), c) : undefined))
    if (!mapa.includes("nombre")) mapa[mapa.findIndex((c) => !c)] = "nombre"
  } else {
    // Sin títulos: el nombre es la primera columna con letras y el precio, la primera con números.
    const muestra = t.slice(0, 8)
    const ancho = Math.max(...muestra.map((f) => f.length))
    const esNumero = (k: number) => muestra.filter((f) => /^[Qq$]?\s*[\d.,]+$/.test(f[k] ?? "")).length >= muestra.length / 2
    mapa = Array.from({ length: ancho }, () => undefined)
    const nombre = mapa.findIndex((_, k) => !esNumero(k))
    if (nombre >= 0) mapa[nombre] = "nombre"
    const precio = mapa.findIndex((c, k) => !c && esNumero(k))
    if (precio >= 0) mapa[precio] = "precio"
    const desc = mapa.findIndex((c, k) => !c && !esNumero(k))
    if (desc >= 0) mapa[desc] = "desc"
  }
  const filas: FilaPegada[] = []
  let ignoradas = 0
  for (const f of conTitulos ? t.slice(1) : t) {
    const x: Partial<Record<Columna, string>> = {}
    mapa.forEach((c, k) => c && (x[c] = f[k] ?? ""))
    if (!x.nombre?.trim()) {
      ignoradas++
      continue
    }
    const precio = numero(x.precio ?? "")
    const antes = numero(x.antes ?? "")
    const quedan = numero(x.quedan ?? "")
    filas.push({
      nombre: x.nombre.slice(0, 90),
      precio: Number.isFinite(precio) ? precio : 0,
      ...(Number.isFinite(antes) && antes > (precio || 0) ? { antes } : {}),
      ...(x.marca ? { marca: x.marca.slice(0, 30) } : {}),
      ...(x.desc ? { desc: x.desc.slice(0, 600) } : {}),
      ...(Number.isFinite(quedan) ? { quedan: Math.floor(quedan) } : {}),
      ...(x.categoria ? { categoria: x.categoria.slice(0, 40) } : {}),
    })
  }
  return { filas, ignoradas, columnas: [...new Set(mapa.filter((c): c is Columna => !!c))] }
}

/** Agrega las filas al catálogo. Las que traen categoría van a la suya (se crea si no existe); las demás, a `destino`. */
export function agregarFilas(menu: Categoria[], filas: FilaPegada[], destino: string, uid: (pre: string) => string, tienda: boolean): Categoria[] {
  const nuevo = menu.map((c) => ({ ...c, items: [...c.items] }))
  for (const f of filas) {
    let c = f.categoria ? nuevo.find((x) => sinTildes(x.nombre) === sinTildes(f.categoria!)) : nuevo.find((x) => x.id === destino)
    if (!c) {
      c = { id: uid("c"), nombre: f.categoria ?? (tienda ? "Productos" : "Menú"), items: [] }
      nuevo.push(c)
    }
    const { categoria: _c, marca, antes, quedan, ...base } = f
    const item: Plato = { id: uid("p"), ...base, ...(tienda ? { ...(marca ? { marca } : {}), ...(antes ? { antes } : {}), ...(quedan !== undefined ? { quedan } : {}) } : {}) }
    c.items.push(item)
  }
  return nuevo.slice(0, 30)
}
