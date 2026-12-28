import { tonoDe } from "./colores"
import type { Categoria, Opcion, Plato } from "./tipos"

// Pegar una lista copiada de Excel o de Google Sheets: cada fila es un producto.

export type FilaPegada = { nombre: string; precio: number; antes?: number; marca?: string; desc?: string; quedan?: number; categoria?: string; tallas?: Opcion[]; colores?: string[] }

type Columna = keyof FilaPegada
const COLUMNAS: [Columna, RegExp][] = [
  ["tallas", /^tallas?\b|numeracion/],
  ["colores", /^color(es)?\b/],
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

/** "S, M, L", "S:3 M:5 L:0" o "38 (2), 39 (1)". El número es cuántas hay de esa talla. */
export function leerTallas(texto: string): Opcion[] {
  const t = texto.trim()
  if (!t) return []
  if (/^(talla )?(u|ú)nica$|^unitalla$/i.test(t)) return [{ nombre: "Única" }]
  const partes = /[,;/|]/.test(t) ? t.split(/[,;/|]/) : (t.match(/[^\s:=()]+(?:\s*[:=]\s*\d+|\s*\(\s*\d+\s*\))?/g) ?? [])
  return partes
    .map((x) => {
      const m = /^(.+?)\s*(?:[:=]\s*(\d+)|\(\s*(\d+)\s*\))$/.exec(x.trim())
      return m ? { nombre: m[1].trim().slice(0, 12), quedan: Number(m[2] ?? m[3]) } : { nombre: x.trim().slice(0, 12) }
    })
    .filter((x) => x.nombre)
    .slice(0, 16)
}

/** Un inventario suele traer una fila por talla y por color: todas son el mismo producto. */
function juntar(a: FilaPegada, b: FilaPegada) {
  for (const t of b.tallas ?? []) {
    const ya = a.tallas?.find((x) => sinTildes(x.nombre) === sinTildes(t.nombre))
    if (!ya) (a.tallas ??= []).push(t)
    else if (t.quedan !== undefined) ya.quedan = (ya.quedan ?? 0) + t.quedan
  }
  for (const c of b.colores ?? []) if (!a.colores?.some((x) => sinTildes(x) === sinTildes(c))) (a.colores ??= []).push(c)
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
    const tallas = leerTallas(x.tallas ?? "")
    // Con una sola talla en la fila, las existencias son de esa talla.
    const deTalla = tallas.length === 1 && tallas[0].quedan === undefined && Number.isFinite(quedan)
    if (deTalla) tallas[0].quedan = Math.floor(quedan)
    const colores = (x.colores ?? "").split(/[,;/|]/).map((c) => c.trim().slice(0, 30)).filter(Boolean).slice(0, 12)
    const fila: FilaPegada = {
      nombre: x.nombre.slice(0, 90),
      precio: Number.isFinite(precio) ? precio : 0,
      ...(Number.isFinite(antes) && antes > (precio || 0) ? { antes } : {}),
      ...(x.marca ? { marca: x.marca.slice(0, 30) } : {}),
      ...(x.desc ? { desc: x.desc.slice(0, 600) } : {}),
      ...(Number.isFinite(quedan) && !deTalla ? { quedan: Math.floor(quedan) } : {}),
      ...(x.categoria ? { categoria: x.categoria.slice(0, 40) } : {}),
      ...(tallas.length ? { tallas } : {}),
      ...(colores.length ? { colores } : {}),
    }
    const mismo = tallas.length || colores.length ? filas.find((y) => (y.tallas || y.colores) && sinTildes(y.nombre) === sinTildes(fila.nombre) && sinTildes(y.categoria ?? "") === sinTildes(fila.categoria ?? "")) : undefined
    if (mismo) juntar(mismo, fila)
    else filas.push(fila)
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
    const { categoria: _c, marca, antes, quedan, tallas, colores, ...base } = f
    const deTienda: Partial<Plato> = {
      ...(marca ? { marca } : {}),
      ...(antes ? { antes } : {}),
      ...(quedan !== undefined ? { quedan } : {}),
      ...(tallas ? { grupos: [{ nombre: "Talla", opciones: tallas }] } : {}),
      ...(colores ? { colores: colores.map((nombre) => ({ nombre, hex: tonoDe(nombre) ?? "#8e8e93" })) } : {}),
    }
    const item: Plato = { id: uid("p"), ...base, ...(tienda ? deTienda : {}) }
    c.items.push(item)
  }
  return nuevo.slice(0, 30)
}
