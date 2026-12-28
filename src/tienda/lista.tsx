import { useMemo, useState, type ReactNode } from "react"
import * as Slider from "@radix-ui/react-slider"
import { SlidersHorizontal } from "lucide-react"

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { useTienda } from "./estado"
import { Enlace } from "./marco"
import { usePiel } from "./piel"
import { agotado, buscar, descuento, dinero, enOferta, enlaceWa, hayTalla, tallasDe, valoresDe, type Producto } from "./util"

type Orden = "destacados" | "menor" | "mayor" | "nombre" | "descuento"
const ORDENES: [Orden, string][] = [
  ["destacados", "Destacados"],
  ["menor", "Precio: menor a mayor"],
  ["mayor", "Precio: mayor a menor"],
  ["descuento", "Mayor descuento"],
  ["nombre", "Nombre"],
]

type Filtros = { precio: [number, number] | null; marcas: string[]; colores: string[]; tallas: string[]; ficha: Record<string, string[]>; disponibles: boolean; ofertas: boolean }
const SIN: Filtros = { precio: null, marcas: [], colores: [], tallas: [], ficha: {}, disponibles: false, ofertas: false }

const unicos = (l: (string | undefined)[]) => [...new Set(l.filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, "es", { numeric: true }))

const LETRAS = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"]
/** Las letras van de chica a grande y los números de menor a mayor. */
const ordenTallas = (l: string[]) => {
  const n = (t: string) => {
    const k = LETRAS.indexOf(t.toUpperCase())
    return k >= 0 ? k : /^\d/.test(t) ? 100 + parseFloat(t) : 1000
  }
  return l.sort((a, b) => n(a) - n(b) || a.localeCompare(b, "es", { numeric: true }))
}

/** Datos de la ficha que sirven para filtrar: los que repiten varios productos y tienen pocas opciones. */
function facetas(lista: Producto[]) {
  const m = new Map<string, Map<string, number>>()
  for (const p of lista)
    for (const d of p.ficha ?? []) {
      if (/garant/i.test(d.t)) continue
      for (const x of valoresDe(d)) {
        if (x.length > 26) continue
        const v = m.get(d.t) ?? m.set(d.t, new Map()).get(d.t)!
        v.set(x, (v.get(x) ?? 0) + 1)
      }
    }
  return [...m]
    .filter(([, v]) => v.size > 1 && v.size <= 8 && [...v.values()].reduce((a, b) => a + b, 0) >= Math.max(2, lista.length * 0.4))
    .slice(0, 3)
    .map(([t, v]) => ({ t, valores: unicos([...v.keys()]) }))
}

export function Lista() {
  const { ruta, sitio, productos, favoritos } = useTienda()
  const cat = ruta.v === "categoria" ? sitio.menu.find((c) => c.id === ruta.id) : undefined
  const texto = ruta.v === "buscar" ? ruta.id : ""
  const base = useMemo(() => {
    if (ruta.v === "categoria") return productos.filter((p) => p.cat === ruta.id)
    if (ruta.v === "ofertas") return productos.filter(enOferta)
    if (ruta.v === "favoritos") return favoritos.flatMap((id) => productos.find((p) => p.id === id) ?? [])
    if (ruta.v === "buscar") return buscar(productos, sitio, ruta.id)
    return productos
  }, [ruta, productos, sitio, favoritos])

  const cabeza: Record<string, [string, string]> = {
    categoria: [cat?.nombre ?? "Categoría", cat?.nota ?? ""],
    ofertas: ["Ofertas.", "Precios que bajaron."],
    favoritos: ["Favoritos.", "Lo que guardaste para después."],
    buscar: [`“${texto}”`, `${base.length} ${base.length === 1 ? "resultado" : "resultados"}`],
    todo: ["Todos los productos.", ""],
  }
  const [t, r] = cabeza[ruta.v] ?? ["Productos", ""]
  // Al cambiar de categoría, los filtros empiezan de cero.
  return <Catalogo key={JSON.stringify([ruta.v, "id" in ruta ? ruta.id : ""])} titulo={ruta.v === "categoria" ? `${t}.` : t} resto={r} base={base} vacio={<Vacio tipo={ruta.v} texto={texto} />} />
}

function Catalogo({ titulo, resto, base, vacio }: { titulo: string; resto: string; base: Producto[]; vacio: ReactNode }) {
  const { Tarjeta } = usePiel()
  const [orden, setOrden] = useState<Orden>("destacados")
  const [f, setF] = useState<Filtros>(SIN)
  const [hoja, setHoja] = useState(false)
  const rango = useMemo<[number, number]>(() => {
    const p = base.map((x) => x.precio)
    return p.length ? [Math.floor(Math.min(...p)), Math.ceil(Math.max(...p))] : [0, 0]
  }, [base])
  const datos = useMemo(() => facetas(base), [base])
  const marcas = useMemo(() => unicos(base.map((p) => p.marca)), [base])
  const colores = useMemo(() => [...new Map(base.flatMap((p) => p.colores ?? []).map((c) => [c.nombre, c.hex]))], [base])
  const tallas = useMemo(() => ordenTallas([...new Set(base.flatMap((p) => tallasDe(p)?.opciones.filter(hayTalla).map((o) => o.nombre) ?? []))]), [base])

  const vista = useMemo(() => {
    const l = base.filter(
      (p) =>
        (!f.precio || (p.precio >= f.precio[0] && p.precio <= f.precio[1])) &&
        (!f.marcas.length || f.marcas.includes(p.marca ?? "")) &&
        (!f.colores.length || p.colores?.some((c) => f.colores.includes(c.nombre))) &&
        (!f.tallas.length || tallasDe(p)?.opciones.some((o) => f.tallas.includes(o.nombre) && hayTalla(o))) &&
        Object.entries(f.ficha).every(([t, v]) => !v.length || p.ficha?.some((d) => d.t === t && valoresDe(d).some((x) => v.includes(x)))) &&
        (!f.disponibles || !agotado(p)) &&
        (!f.ofertas || enOferta(p))
    )
    const cmp: Record<Orden, (a: Producto, b: Producto) => number> = {
      destacados: (a, b) => Number(agotado(a)) - Number(agotado(b)) || Number(!!b.destacado) - Number(!!a.destacado),
      menor: (a, b) => a.precio - b.precio,
      mayor: (a, b) => b.precio - a.precio,
      nombre: (a, b) => a.nombre.localeCompare(b.nombre, "es", { numeric: true }),
      descuento: (a, b) => descuento(b) - descuento(a),
    }
    return [...l].sort(cmp[orden])
  }, [base, f, orden])

  const activos = (f.precio ? 1 : 0) + f.marcas.length + f.colores.length + f.tallas.length + Object.values(f.ficha).reduce((a, v) => a + v.length, 0) + Number(f.disponibles) + Number(f.ofertas)
  const conFiltros = base.length > 3
  const panel = <Panel f={f} setF={setF} rango={rango} marcas={marcas} colores={colores} tallas={tallas} datos={datos} hayOfertas={base.some(enOferta)} hayAgotados={base.some(agotado)} />

  return (
    <div className="contenido pt-9 pb-14 md:pt-14">
      <h1 className="t-pagina text-balance">
        {titulo} {resto && <span className="text-suave">{resto}</span>}
      </h1>
      {base.length === 0 ? (
        vacio
      ) : (
        <div className={cn("mt-7 md:mt-10", conFiltros && "lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12")}>
          {conFiltros && <aside aria-label="Filtros" className="hidden lg:block"><div className="sticky top-24 max-h-[calc(100svh-7rem)] overflow-y-auto -ml-1 pr-2 pb-4 pl-1">{panel}</div></aside>}
          <div>
            <div className="mb-6 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-3 text-[15px]">
              <p className="text-suave max-sm:w-full" role="status">
                {vista.length} {vista.length === 1 ? "producto" : "productos"}
              </p>
              <div className="flex items-center gap-2 max-sm:w-full max-sm:*:flex-1">
                {conFiltros && (
                  <button type="button" onClick={() => setHoja(true)} className="inline-flex h-11 items-center justify-center gap-2 rounded-boton bg-placa px-4 font-medium lg:hidden">
                    <SlidersHorizontal className="size-4" />
                    Filtrar{activos > 0 && ` (${activos})`}
                  </button>
                )}
                {base.length > 1 && (
                  <label className="relative inline-flex h-11 min-w-0 items-center rounded-boton bg-placa pl-4 font-medium">
                    <span className="sr-only">Ordenar por</span>
                    <select value={orden} onChange={(e) => setOrden(e.target.value as Orden)} className="h-full appearance-none rounded-boton bg-transparent pr-9 outline-none max-sm:w-full [&>option]:bg-fondo [&>option]:text-texto">
                      {ORDENES.filter(([o]) => o !== "descuento" || base.some(enOferta)).map(([o, t]) => (
                        <option key={o} value={o}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <svg viewBox="0 0 12 8" className="pointer-events-none absolute right-4 w-3" aria-hidden="true">
                      <path d="m1 1.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  </label>
                )}
              </div>
            </div>
            {vista.length > 0 && <h2 className="sr-only">Productos</h2>}
            {vista.length ? (
              <div className={cn("grid grid-cols-2 gap-x-3.5 gap-y-9 sm:gap-x-5", conFiltros ? "md:grid-cols-3" : "md:grid-cols-3 lg:grid-cols-4")}>
                {vista.map((p) => (
                  <Tarjeta key={p.id} p={p} />
                ))}
              </div>
            ) : (
              <p className="py-10 text-suave">
                Ningún producto cumple con todos los filtros.{" "}
                <button type="button" onClick={() => setF(SIN)} className="font-medium text-enlace hover:underline">
                  Quitar los filtros
                </button>
              </p>
            )}
          </div>
        </div>
      )}
      <Sheet open={hoja} onOpenChange={setHoja}>
        <SheetContent side="bottom" className="max-h-[88dvh] gap-0 rounded-t-placa border-0 p-0">
          <SheetHeader className="border-b px-5 py-4">
            <SheetTitle className="text-[19px]">Filtrar</SheetTitle>
            <SheetDescription className="sr-only">Elige qué productos quieres ver.</SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto px-5 py-5">{panel}</div>
          <div className="flex gap-3 border-t px-5 pt-3 pb-[calc(14px+env(safe-area-inset-bottom))]">
            <button type="button" onClick={() => setF(SIN)} className="h-12 flex-1 rounded-boton bg-placa font-medium">
              Quitar todo
            </button>
            <button type="button" onClick={() => setHoja(false)} className="h-12 flex-[1.6] rounded-boton bg-boton font-medium text-sobre">
              Ver {vista.length} {vista.length === 1 ? "producto" : "productos"}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}

type PanelProps = {
  f: Filtros
  setF: (f: Filtros) => void
  rango: [number, number]
  marcas: string[]
  colores: [string, string][]
  tallas: string[]
  datos: { t: string; valores: string[] }[]
  hayOfertas: boolean
  hayAgotados: boolean
}

function Panel({ f, setF, rango, marcas, colores, tallas, datos, hayOfertas, hayAgotados }: PanelProps) {
  const alternar = (l: string[], v: string) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v])
  const precio = f.precio ?? rango
  const paso = rango[1] - rango[0] > 2000 ? 50 : 5
  return (
    <div className="grid gap-7 text-[15px]">
      {tallas.length > 1 && (
        <fieldset>
          <legend className="font-semibold">Talla</legend>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tallas.map((t) => (
              <button key={t} type="button" aria-pressed={f.tallas.includes(t)} onClick={() => setF({ ...f, tallas: alternar(f.tallas, t) })} className="talla h-10 min-w-10 px-2.5 text-[14px]">
                {t}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {rango[1] > rango[0] && (
        <fieldset>
          <legend className="font-semibold">Precio</legend>
          <Slider.Root
            value={precio}
            min={rango[0]}
            max={rango[1]}
            step={paso}
            minStepsBetweenThumbs={1}
            onValueChange={(v) => setF({ ...f, precio: v[0] <= rango[0] && v[1] >= rango[1] ? null : [v[0], v[1]] })}
            className="relative mt-4 flex h-7 touch-none items-center select-none"
          >
            <Slider.Track className="relative h-1 grow rounded-full bg-linea">
              <Slider.Range className="absolute h-full rounded-full bg-texto" />
            </Slider.Track>
            {["Precio mínimo", "Precio máximo"].map((t) => (
              <Slider.Thumb key={t} aria-label={t} className="block size-6 rounded-full border-2 border-texto bg-fondo shadow-sm outline-offset-2" />
            ))}
          </Slider.Root>
          <p className="mt-1.5 flex justify-between text-suave tabular-nums">
            <span>{dinero(precio[0])}</span>
            <span>{dinero(precio[1])}</span>
          </p>
        </fieldset>
      )}
      {(hayOfertas || hayAgotados) && (
        <fieldset className="grid gap-1">
          <legend className="sr-only">Mostrar</legend>
          {hayOfertas && <Casilla si={f.ofertas} onCambio={() => setF({ ...f, ofertas: !f.ofertas })}>Solo ofertas</Casilla>}
          {hayAgotados && <Casilla si={f.disponibles} onCambio={() => setF({ ...f, disponibles: !f.disponibles })}>Solo disponibles</Casilla>}
        </fieldset>
      )}
      {marcas.length > 1 && (
        <fieldset className="grid gap-1">
          <legend className="mb-1.5 font-semibold">Marca</legend>
          {marcas.map((m) => (
            <Casilla key={m} si={f.marcas.includes(m)} onCambio={() => setF({ ...f, marcas: alternar(f.marcas, m) })}>
              {m}
            </Casilla>
          ))}
        </fieldset>
      )}
      {colores.length > 2 && (
        <fieldset>
          <legend className="font-semibold">Color</legend>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {colores.map(([n, h]) => (
              <button
                key={n}
                type="button"
                title={n}
                aria-label={n}
                aria-pressed={f.colores.includes(n)}
                onClick={() => setF({ ...f, colores: alternar(f.colores, n) })}
                className={cn("size-8 rounded-full inset-ring inset-ring-black/15 ring-2 ring-offset-2 ring-offset-fondo", f.colores.includes(n) ? "ring-texto" : "ring-transparent hover:ring-linea")}
                style={{ background: h }}
              />
            ))}
          </div>
        </fieldset>
      )}
      {datos.map((d) => (
        <fieldset key={d.t} className="grid gap-1">
          <legend className="mb-1.5 font-semibold">{d.t}</legend>
          {d.valores.map((v) => (
            <Casilla key={v} si={(f.ficha[d.t] ?? []).includes(v)} onCambio={() => setF({ ...f, ficha: { ...f.ficha, [d.t]: alternar(f.ficha[d.t] ?? [], v) } })}>
              {v}
            </Casilla>
          ))}
        </fieldset>
      ))}
    </div>
  )
}

function Casilla({ si, onCambio, children }: { si: boolean; onCambio: () => void; children: ReactNode }) {
  return (
    <label className="flex min-h-9 cursor-pointer items-center gap-3">
      <input type="checkbox" checked={si} onChange={onCambio} className="size-[18px] shrink-0 cursor-pointer accent-(--texto)" />
      {children}
    </label>
  )
}

function Vacio({ tipo, texto }: { tipo: string; texto: string }) {
  const { sitio } = useTienda()
  const t: Record<string, string> = {
    favoritos: "Toca el corazón de un producto y lo encuentras aquí cuando vuelvas.",
    buscar: "Revisa que esté bien escrito o prueba con una palabra más corta.",
    ofertas: "Ahora mismo no hay ofertas. Vuelve pronto.",
    categoria: "Todavía no hay productos en esta categoría.",
  }
  return (
    <div className="mt-6 max-w-lg pb-24">
      <p className="text-[19px] text-suave">{t[tipo] ?? "Todavía no hay productos."}</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Enlace a={{ v: "todo" }} className="h-11 rounded-boton bg-boton px-6 font-medium text-sobre hover:opacity-90">
          Ver todos los productos
        </Enlace>
        {tipo === "buscar" && sitio.whatsapp && (
          <a href={enlaceWa(sitio.whatsapp, `Hola, busco: ${texto}. ¿Lo tienen?`)} target="_blank" rel="noopener" className="inline-flex h-11 items-center rounded-boton bg-placa px-6 font-medium">
            Preguntar por WhatsApp
          </a>
        )}
      </div>
    </div>
  )
}
