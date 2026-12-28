import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { flushSync } from "react-dom"

import type { Sitio } from "@/armar/tipos"
import type { Origen } from "./datos"
import { agotado, describir, hayTalla, quedaDe, reducido, todos, type Producto } from "./util"

// ---------------------------------------------------------------- Rutas

export type Ruta =
  | { v: "inicio" }
  | { v: "categoria"; id: string }
  | { v: "producto"; id: string }
  | { v: "buscar"; id: string }
  | { v: "todo" | "ofertas" | "favoritos" | "arma" | "comparar" }

export const INICIO: Ruta = { v: "inicio" }
const SUELTAS = ["todo", "ofertas", "favoritos", "arma", "comparar"] as const

function leerRuta(h: string): Ruta {
  const [v, id] = h.replace(/^#\/?/, "").split("/")
  const x = id ? decodeURIComponent(id) : ""
  if (v === "c" && x) return { v: "categoria", id: x }
  if (v === "p" && x) return { v: "producto", id: x }
  if (v === "buscar" && x) return { v: "buscar", id: x }
  const suelta = SUELTAS.find((s) => s === v)
  return suelta ? { v: suelta } : INICIO
}

export function textoRuta(r: Ruta): string {
  if (r.v === "inicio") return "#/"
  if (r.v === "categoria") return `#/c/${encodeURIComponent(r.id)}`
  if (r.v === "producto") return `#/p/${encodeURIComponent(r.id)}`
  if (r.v === "buscar") return `#/buscar/${encodeURIComponent(r.id)}`
  return `#/${r.v}`
}

/**
 * Modos:
 *   hash     la ruta va en la dirección (#/p/iphone): se puede compartir y el botón Atrás funciona
 *   estado   la dirección lleva otra cosa (#c=...): la ruta se guarda en el historial, sin tocar la dirección
 *   memoria  dentro de otra página (la vista previa): no toca el historial de quien la muestra
 */
type Modo = "hash" | "estado" | "memoria"

function useRutas(origen: Origen, vista: boolean) {
  const modo: Modo = vista || window.parent !== window ? "memoria" : origen.tipo === "enlace" ? "estado" : "hash"
  const [ruta, setRuta] = useState<Ruta>(() =>
    modo === "hash" ? leerRuta(location.hash) : modo === "estado" ? (history.state?.ruta ?? INICIO) : leerRuta(location.hash.replace(/^#vista[a-z-]*/, ""))
  )

  useEffect(() => {
    if (modo === "memoria") return
    history.scrollRestoration = "manual"
    const volver = () => {
      const r = modo === "hash" ? leerRuta(location.hash) : ((history.state?.ruta as Ruta) ?? INICIO)
      const y = Number(history.state?.y) || 0
      setRuta(r)
      requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" })))
    }
    addEventListener("popstate", volver)
    return () => removeEventListener("popstate", volver)
  }, [modo])

  const ir = useCallback(
    (r: Ruta, desde?: HTMLElement | null) => {
      const cambiar = () => {
        if (modo !== "memoria") {
          history.replaceState({ ...history.state, y: window.scrollY }, "")
          history.pushState({ ruta: r, y: 0 }, "", modo === "hash" ? textoRuta(r) : location.href)
        }
        flushSync(() => setRuta(r))
        window.scrollTo({ top: 0, behavior: "instant" })
      }
      const d = document as Document & { startViewTransition?: (f: () => void) => { finished: Promise<void> } }
      if (!d.startViewTransition || reducido() || document.hidden) return cambiar()
      // La foto que se tocó viaja hasta su lugar en la ficha del producto.
      const foto = r.v === "producto" ? desde?.closest("[data-producto]")?.querySelector<HTMLElement>("[data-foto]") : null
      if (foto) foto.style.viewTransitionName = "foto"
      const t = d.startViewTransition(() => {
        if (foto) foto.style.viewTransitionName = ""
        cambiar()
      })
      t.finished.catch(() => {})
    },
    [modo]
  )
  return { ruta, ir }
}

// ---------------------------------------------------------------- Bolsa y favoritos

export type Linea = { id: string; color?: string; opciones?: string[]; n: number }
export type LineaVista = Linea & { clave: string; p: Producto; precio: number; detalle: string; tope: number }

const claveDe = (l: Pick<Linea, "id" | "color" | "opciones">) => [l.id, l.color ?? "", ...(l.opciones ?? [])].join("|")

/** Precio de un producto con las opciones elegidas. */
export function precioCon(p: Producto, opciones?: string[]) {
  return p.precio + (p.grupos ?? []).reduce((a, g, i) => a + (g.opciones.find((o) => o.nombre === opciones?.[i])?.mas ?? 0), 0)
}

function leer<T>(clave: string, si_no: T): T {
  try {
    return (JSON.parse(localStorage.getItem(clave) ?? "null") as T) ?? si_no
  } catch {
    return si_no
  }
}
function escribir(clave: string, v: unknown) {
  try {
    localStorage.setItem(clave, JSON.stringify(v))
  } catch {
    /* sin almacenamiento: dura lo que la visita */
  }
}

type Tienda = {
  sitio: Sitio
  origen: Origen
  /** false = solo catálogo: los productos se preguntan por WhatsApp. */
  conBolsa: boolean
  productos: Producto[]
  ruta: Ruta
  ir: (r: Ruta, desde?: HTMLElement | null) => void
  lineas: LineaVista[]
  unidades: number
  total: number
  envio: number
  /** La tienda no puso el costo del envío: se confirma por WhatsApp. */
  envioPendiente: boolean
  /** Cuánto falta para el envío gratis (0 si ya lo tiene o no aplica). */
  faltaEnvio: number
  agregar: (p: Producto, o?: { color?: string; opciones?: string[]; n?: number }) => void
  agregarVarios: (ps: Producto[]) => void
  cambiar: (clave: string, n: number) => void
  vaciar: () => void
  bolsa: boolean
  setBolsa: (v: boolean) => void
  favoritos: string[]
  favorito: (id: string) => void
  comparando: string[]
  comparar: (id: string) => void
  avisar: (t: string) => void
  avisoActual: { texto: string; n: number } | null
}

const Contexto = createContext<Tienda | null>(null)
export const useTienda = () => useContext(Contexto)!

const MAX = 99
export const MAX_COMPARAR = 3

export function ProveedorTienda({ sitio, origen, vista, children }: { sitio: Sitio; origen: Origen; vista: boolean; children: ReactNode }) {
  const { ruta, ir } = useRutas(origen, vista)
  const ambito = origen.tipo === "publica" ? origen.dir : origen.tipo === "local" ? origen.id : `demo-${sitio.plantilla}`
  const guarda = origen.tipo !== "editor"
  const [crudas, setCrudas] = useState<Linea[]>(() => (guarda ? leer<Linea[]>(`bolsa:${ambito}`, []) : []))
  const [favoritos, setFavoritos] = useState<string[]>(() => (guarda ? leer<string[]>(`favoritos:${ambito}`, []) : []))
  const [comparando, setComparando] = useState<string[]>([])
  const [bolsa, setBolsa] = useState(false)
  const [avisoActual, setAviso] = useState<{ texto: string; n: number } | null>(null)

  useEffect(() => void (guarda && escribir(`bolsa:${ambito}`, crudas)), [crudas, ambito, guarda])
  useEffect(() => void (guarda && escribir(`favoritos:${ambito}`, favoritos)), [favoritos, ambito, guarda])
  useEffect(() => {
    if (!avisoActual) return
    const t = setTimeout(() => setAviso(null), 2600)
    return () => clearTimeout(t)
  }, [avisoActual])

  const productos = useMemo(() => todos(sitio), [sitio])
  const porId = useMemo(() => new Map(productos.map((p) => [p.id, p])), [productos])

  // Los precios y las existencias salen siempre del catálogo de hoy, no de cuando se guardó la bolsa.
  const lineas = useMemo(
    () =>
      (Array.isArray(crudas) ? crudas : []).flatMap((l): LineaVista[] => {
        const p = porId.get(l?.id)
        if (!p || agotado(p)) return []
        const opciones = p.grupos?.map((g, i) => (g.opciones.some((o) => o.nombre === l.opciones?.[i]) ? l.opciones![i] : (g.opciones.find(hayTalla) ?? g.opciones[0]).nombre))
        const color = p.colores?.length ? (p.colores.some((c) => c.nombre === l.color) ? l.color : p.colores[0].nombre) : undefined
        const tope = quedaDe(p, opciones)
        if (tope === 0) return []
        return [{ ...l, color, opciones, tope: tope ?? MAX, n: Math.max(1, Math.min(l.n || 1, tope ?? MAX)), clave: claveDe(l), p, precio: precioCon(p, opciones), detalle: describir(p, color, opciones) }]
      }),
    [crudas, porId]
  )
  const unidades = lineas.reduce((a, l) => a + l.n, 0)
  const total = lineas.reduce((a, l) => a + l.n * l.precio, 0)
  const gratis = sitio.envioGratis ?? 0
  const envio = sitio.domicilio === false ? 0 : gratis > 0 && total >= gratis ? 0 : (sitio.envio ?? 0)
  const envioPendiente = sitio.domicilio !== false && sitio.envio === undefined && !(gratis > 0 && total >= gratis)
  const faltaEnvio = sitio.domicilio !== false && (sitio.envio ?? 0) > 0 && gratis > 0 && total > 0 && total < gratis ? gratis - total : 0

  const avisar = useCallback((texto: string) => setAviso((a) => ({ texto, n: (a?.n ?? 0) + 1 })), [])

  const sumar = (previas: Linea[], p: Producto, o: { color?: string; opciones?: string[]; n?: number } = {}) => {
    const nueva: Linea = {
      id: p.id,
      color: o.color ?? p.colores?.[0]?.nombre,
      opciones: o.opciones ?? p.grupos?.map((g) => (g.opciones.find(hayTalla) ?? g.opciones[0]).nombre),
      n: o.n ?? 1,
    }
    const clave = claveDe(nueva)
    const tope = quedaDe(p, nueva.opciones) ?? MAX
    return previas.some((l) => claveDe(l) === clave)
      ? previas.map((l) => (claveDe(l) === clave ? { ...l, n: Math.min(l.n + nueva.n, tope) } : l))
      : [...previas, { ...nueva, n: Math.min(nueva.n, tope) }]
  }

  const valor: Tienda = {
    sitio,
    origen,
    conBolsa: !sitio.catalogo,
    productos,
    ruta,
    ir: (r, desde) => {
      setBolsa(false)
      ir(r, desde)
    },
    lineas,
    unidades,
    total,
    envio,
    envioPendiente,
    faltaEnvio,
    agregar: (p, o) => {
      if (agotado(p)) return
      setCrudas((prev) => sumar(prev, p, o))
      setBolsa(true)
    },
    agregarVarios: (ps) => {
      setCrudas((prev) => ps.filter((p) => !agotado(p)).reduce((a, p) => sumar(a, p), prev))
      setBolsa(true)
    },
    cambiar: (clave, n) =>
      setCrudas((prev) => (n <= 0 ? prev.filter((l) => claveDe(l) !== clave) : prev.map((l) => (claveDe(l) === clave ? { ...l, n: Math.min(n, lineas.find((x) => x.clave === clave)?.tope ?? MAX) } : l)))),
    vaciar: () => setCrudas([]),
    bolsa,
    setBolsa,
    favoritos,
    favorito: (id) => {
      const ya = favoritos.includes(id)
      setFavoritos(ya ? favoritos.filter((x) => x !== id) : [...favoritos, id])
      avisar(ya ? "Quitado de favoritos" : "Guardado en favoritos")
    },
    comparando,
    comparar: (id) => {
      if (comparando.includes(id)) return setComparando(comparando.filter((x) => x !== id))
      if (comparando.length >= MAX_COMPARAR) return avisar(`Puedes comparar hasta ${MAX_COMPARAR} productos`)
      setComparando([...comparando, id])
    },
    avisar,
    avisoActual,
  }
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}
