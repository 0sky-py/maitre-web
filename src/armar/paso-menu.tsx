import { useMemo, useState } from "react"
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, ClipboardPaste, ImageIcon, Plus, Search, Star, Trash2, X } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { MARCA } from "@/lib/marca"
import { waHref } from "@/lib/whatsapp"
import { tallasDe } from "@/tienda/util"
import { cn } from "@/lib/utils"
import { Campo, Interruptor, Lista, Precio, SubirFoto } from "./campos"
import { EditorProducto } from "./editor-producto"
import { verFoto } from "./fotos"
import { deRopa } from "./normalizar"
import { agregarFilas, leerLista } from "./pegar"
import { esTienda, infoDe, palabras } from "./plantillas"
import type { Categoria, Plato, Sitio } from "./tipos"
import { useEscritorio } from "./vista"

export type CambiarMenu = (fn: (menu: Categoria[]) => Categoria[]) => void

export const uid = (pre: string) => pre + Math.random().toString(36).slice(2, 9)
const precioTexto = (n: number) => n.toLocaleString("en-US", Number.isInteger(n) ? undefined : { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const plano = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

/** "S a XL, 14 unidades": lo que hace falta ver de un vistazo en la lista. */
function tallasTexto(p: Plato) {
  const o = tallasDe(p)?.opciones
  if (!o?.length) return ""
  const cuenta = o.filter((x) => x.quedan !== undefined)
  const n = cuenta.reduce((a, x) => a + x.quedan!, 0)
  const cuales = o.length === 1 ? `Talla ${o[0].nombre}` : `${o[0].nombre} a ${o.at(-1)!.nombre}`
  return cuales + (cuenta.length ? (n === 0 ? ", agotado" : n === 1 ? ", 1 unidad" : `, ${n} unidades`) : "")
}

type Props = { sitio: Sitio; cambiarMenu: CambiarMenu; menuEditado: boolean; /** El producto que se está editando, para mostrarlo en la vista previa. */ mirar: (id: string | undefined) => void }

export function PasoMenu({ sitio, cambiarMenu, menuEditado, mirar }: Props) {
  const [abierto, setAbierto] = useState<{ c: number; i: number } | null>(null)
  const [pegar, setPegar] = useState(false)
  const [q, setQ] = useState("")
  const menu = sitio.menu
  const w = palabras(sitio)
  const tienda = esTienda(sitio)
  const total = menu.reduce((a, c) => a + c.items.length, 0)
  const largo = total > 14
  // Con muchas categorías, se abren de una en una.
  const [plegadas, setPlegadas] = useState<Set<string>>(() => new Set(menu.length > 3 && largo ? menu.slice(1).map((c) => c.id) : []))
  const filtro = plano(q.trim())
  const coincide = (p: Plato) => !filtro || plano(`${p.marca ?? ""} ${p.nombre}`).includes(filtro)
  const hay = useMemo(() => !filtro || menu.some((c) => c.items.some(coincide)), [filtro, menu]) // eslint-disable-line react-hooks/exhaustive-deps

  const abrir = (x: { c: number; i: number } | null) => {
    setAbierto(x)
    mirar(x ? menu[x.c]?.items[x.i]?.id : undefined)
  }
  const mover = <T,>(lista: T[], i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= lista.length) return lista
    const copia = [...lista]
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
    return copia
  }
  const agregar = (ci: number) => {
    const id = uid("p")
    cambiarMenu((m) => m.map((c, k) => (k === ci ? { ...c, items: [...c.items, { id, nombre: "", precio: 0 }] } : c)))
    setAbierto({ c: ci, i: menu[ci].items.length })
    if (tienda) mirar(id)
  }
  const vaciar = () => {
    if (!window.confirm(`¿Vaciar el ${w.lista}? Se borran todas las ${w.secciones} y los ${w.items} que hay.`)) return
    cambiarMenu(() => [{ id: uid("c"), nombre: tienda ? "Productos" : "Menú", items: [] }])
    setPlegadas(new Set())
  }
  const borrar = (ci: number) => {
    const c = menu[ci]
    if (c.items.length && !window.confirm(`¿Borrar la ${w.seccion} “${c.nombre}” con ${c.items.length === 1 ? `su ${w.item}` : `sus ${c.items.length} ${w.items}`}?`)) return
    cambiarMenu((m) => (m.length > 1 ? m.filter((_, k) => k !== ci) : [{ ...m[0], items: [] }]))
  }
  const editarSeccion = (ci: number, c: Partial<Categoria>) => cambiarMenu((m) => m.map((x, k) => (k === ci ? { ...x, ...c } : x)))
  const plegar = (id: string) =>
    setPlegadas((s) => {
      const n = new Set(s)
      if (!n.delete(id)) n.add(id)
      return n
    })

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {!menuEditado && (
        <div className="flex flex-col gap-4 rounded-[24px] bg-foreground p-5 text-background sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="text-[15px] leading-snug text-pretty">
            Empiezas con un {w.lista} de ejemplo ({total} {w.items}) para ver cómo queda. Cambia los {w.items} por los tuyos, o vacíalo y empieza desde cero.
          </p>
          <Button size="sm" className="shrink-0 self-start bg-background text-foreground hover:bg-background/85 sm:self-center" onClick={vaciar}>
            Vaciar
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        {largo && (
          <label className="relative min-w-52 flex-1">
            <span className="sr-only">Buscar en tu {w.lista}</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Buscar entre ${total} ${w.items}`} className="border-transparent bg-card pl-11" />
            {q && (
              <button type="button" onClick={() => setQ("")} aria-label="Borrar la búsqueda" className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted">
                <X className="size-4" />
              </button>
            )}
          </label>
        )}
        <Button variant="secondary" size="lg" onClick={() => setPegar(true)} className="bg-card hover:bg-secondary">
          <ClipboardPaste />
          Pegar una lista
        </Button>
        {menuEditado && total > 0 && !filtro && (
          <Button variant="ghost" size="lg" onClick={vaciar} className="text-muted-foreground">
            Vaciar
          </Button>
        )}
      </div>
      {!hay && <p className="text-muted-foreground">No hay {w.items} con “{q.trim()}”.</p>}

      {menu.map((c, ci) => {
        const items = c.items.map((p, i) => ({ p, i })).filter(({ p }) => coincide(p))
        if (filtro && !items.length) return null
        const cerrada = !filtro && plegadas.has(c.id)
        return (
          <section key={c.id} className="overflow-hidden rounded-[24px] bg-card" aria-label={`${w.seccion} ${c.nombre}`}>
            <header className="flex items-center gap-1 p-3 pl-4 sm:p-4 sm:pl-5">
              <button type="button" onClick={() => plegar(c.id)} aria-expanded={!cerrada} aria-label={cerrada ? `Abrir ${c.nombre}` : `Cerrar ${c.nombre}`} className="-ml-2 grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted">
                <ChevronDown className={cn("size-5 transition-transform", cerrada && "-rotate-90")} />
              </button>
              <input
                aria-label={`Nombre de la ${w.seccion}`}
                value={c.nombre}
                maxLength={40}
                className="h-11 min-w-0 flex-1 rounded-xl bg-transparent px-2 text-[21px] font-semibold tracking-[-0.02em] outline-none hover:bg-muted focus:bg-muted focus:ring-2 focus:ring-foreground"
                onChange={(e) => editarSeccion(ci, { nombre: e.target.value })}
              />
              <span className="shrink-0 px-1 text-[15px] text-muted-foreground tabular-nums">{c.items.length}</span>
              <Button variant="ghost" size="icon" aria-label={`Subir la ${w.seccion}`} disabled={ci === 0} onClick={() => cambiarMenu((m) => mover(m, ci, -1))}>
                <ArrowUp />
              </Button>
              <Button variant="ghost" size="icon" aria-label={`Bajar la ${w.seccion}`} disabled={ci === menu.length - 1} onClick={() => cambiarMenu((m) => mover(m, ci, 1))} className="max-sm:hidden">
                <ArrowDown />
              </Button>
              <Button variant="ghost" size="icon" aria-label={`Borrar la ${w.seccion} ${c.nombre}`} onClick={() => borrar(ci)}>
                <Trash2 />
              </Button>
            </header>
            {!cerrada && (
              <>
                {(sitio.plantilla === "bruma" || tienda) && !filtro && (
                  <div className="px-4 pb-4 sm:px-5">
                    <Input
                      aria-label={`Nota de la ${w.seccion}`}
                      value={c.nota ?? ""}
                      maxLength={80}
                      className="h-11 text-[15px]"
                      placeholder={!tienda ? "Nota opcional, por ejemplo: Hasta las 12:00" : deRopa(sitio) ? "Una frase opcional, como: Sueltos y ligeros" : "Una frase opcional, como: Nuevos y reacondicionados"}
                      onChange={(e) => editarSeccion(ci, { nota: e.target.value })}
                    />
                  </div>
                )}
                {items.length > 0 ? (
                  <ul className="border-t">
                    {items.map(({ p, i }) => {
                      const src = verFoto(p.foto, 112, 112)
                      const dato = tienda
                        ? [p.marca, tallasTexto(p), p.quedan === 0 ? "Agotado" : p.quedan !== undefined && `Quedan ${p.quedan}`, (p.colores?.length ?? 0) > 1 && `${p.colores!.length} colores`].filter(Boolean).join(", ")
                        : p.desc
                      return (
                        <li key={p.id} className="border-b last:border-b-0">
                          <button type="button" onClick={() => abrir({ c: ci, i })} className="flex w-full items-center gap-3.5 px-4 py-2.5 text-left transition-colors outline-none hover:bg-muted focus-visible:bg-muted sm:px-5">
                            <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted text-muted-foreground">
                              {src ? <img src={src} alt="" className="size-full object-cover" loading="lazy" /> : <ImageIcon className="size-5" />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-medium">{p.nombre || `${w.item[0].toUpperCase()}${w.item.slice(1)} sin nombre`}</span>
                              {dato && <span className="block truncate text-[14px] text-muted-foreground">{dato}</span>}
                            </span>
                            {p.destacado && <Star className="size-4 shrink-0 fill-foreground" aria-label="Destacado" />}
                            <span className="shrink-0 text-right font-medium tabular-nums">
                              Q{precioTexto(p.precio)}
                              {tienda && !!p.antes && p.antes > p.precio && <s className="block text-[13px] font-normal text-muted-foreground">Q{precioTexto(p.antes)}</s>}
                            </span>
                            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="border-t px-5 pt-4 text-[15px] text-muted-foreground">
                    Esta {w.seccion} todavía no tiene {w.items}.
                  </p>
                )}
                {!filtro && (
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2 sm:p-3">
                    <Button variant="ghost" onClick={() => agregar(ci)}>
                      <Plus />
                      Agregar {w.item}
                    </Button>
                    {tienda && (
                      <label className="flex min-h-10 cursor-pointer items-center gap-2.5 px-3 text-[14px]">
                        <input type="checkbox" checked={!!c.extras} onChange={(e) => editarSeccion(ci, { extras: e.target.checked })} className="size-[18px] accent-[var(--foreground)]" />
                        Mostrarla en la portada
                      </label>
                    )}
                  </div>
                )}
              </>
            )}
          </section>
        )
      })}

      {!filtro && menu.length < 30 && (
        <Button variant="secondary" size="lg" onClick={() => cambiarMenu((m) => [...m, { id: uid("c"), nombre: tienda ? "Categoría nueva" : "Sección nueva", items: [] }])} className="justify-self-start bg-card hover:bg-secondary">
          <Plus />
          Agregar {w.seccion}
        </Button>
      )}

      <p className="text-[15px] text-muted-foreground">
        {tienda ? "¿Son muchos productos? " : "¿Tienes tu menú en foto o en PDF? "}
        <a
          className="font-medium text-jade underline-offset-4 hover:underline"
          href={waHref(tienda ? `Hola, estoy armando mi tienda en ${MARCA} y tengo muchos productos. ¿Cuánto cuesta que los suban ustedes?` : `Hola, estoy armando mi página en ${MARCA}. Les mando mi menú para que lo pasen ustedes.`) ?? "#"}
          target="_blank"
          rel="noopener"
        >
          Mándanos la lista por WhatsApp
        </a>{" "}
        {tienda ? "y te decimos cuánto cuesta que los subamos." : "y lo pasamos nosotros."}
      </p>

      {tienda ? (
        <EditorProducto sitio={sitio} abierto={abierto} abrir={abrir} cambiarMenu={cambiarMenu} />
      ) : (
        <EditorPlato sitio={sitio} abierto={abierto} cerrar={() => abrir(null)} cambiarMenu={cambiarMenu} />
      )}
      <PegarLista abierta={pegar} cerrar={() => setPegar(false)} sitio={sitio} menuEditado={menuEditado} cambiarMenu={cambiarMenu} />
    </div>
  )
}

/** Productos o platos copiados de Excel. */
function PegarLista({ abierta, cerrar, sitio, menuEditado, cambiarMenu }: { abierta: boolean; cerrar: () => void; sitio: Sitio; menuEditado: boolean; cambiarMenu: CambiarMenu }) {
  const escritorio = useEscritorio()
  const w = palabras(sitio)
  const tienda = esTienda(sitio)
  const [texto, setTexto] = useState("")
  const [destino, setDestino] = useState("")
  const [quitar, setQuitar] = useState(true)
  const { filas, ignoradas, columnas } = useMemo(() => leerLista(texto), [texto])
  const ropa = deRopa(sitio)
  const conCategoria = columnas.includes("categoria")

  const agregar = () => {
    // Si el catálogo sigue siendo el de ejemplo, lo normal es reemplazarlo.
    const limpio = !menuEditado && quitar
    cambiarMenu((m) => agregarFilas(limpio ? [] : m, filas, limpio ? "" : destino || m[0]?.id, uid, tienda))
    toast(filas.length === 1 ? `Se agregó 1 ${w.item}` : `Se agregaron ${filas.length} ${w.items}`, { description: "Tócalos para ponerles foto." })
    setTexto("")
    cerrar()
  }
  return (
    <Sheet open={abierta} onOpenChange={(v) => !v && cerrar()}>
      <SheetContent side={escritorio ? "left" : "bottom"} velo="lg:bg-black/15" className={cn("gap-0 border-0 p-0", escritorio ? "w-full shadow-2xl sm:max-w-[540px]" : "max-h-[92dvh] rounded-t-[24px]")}>
        <SheetHeader className="px-5 pt-6 pb-4 sm:px-7">
          <SheetTitle className="text-[24px] tracking-[-0.025em]">Pegar una lista</SheetTitle>
          <SheetDescription className="text-[15px] leading-snug">
            Copia las filas de Excel o de Google Sheets y pégalas aquí. Con los títulos arriba reconocemos: Nombre, Precio{!tienda ? ", Descripción y Sección" : ropa ? ", Precio anterior, Marca, Categoría, Color, Talla, Existencias y Descripción. Si cada talla viene en su propia fila, las juntamos" : ", Precio anterior, Marca, Existencias, Descripción y Categoría"}.
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-5 overflow-y-auto px-5 pb-6 sm:px-7">
          <Textarea
            aria-label="Lista"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            rows={7}
            spellCheck={false}
            className="max-h-60 min-h-40 overflow-auto font-mono text-[14px] whitespace-pre"
            placeholder={!tienda ? "Nombre\tPrecio\tSección\nPepián de pollo\t75\tPlatos fuertes" : ropa ? "Nombre\tPrecio\tTallas\nCamisa de lino\t325\tS:3, M:5, L:0\nPantalón recto\t395\t28, 30, 32" : "Nombre\tPrecio\tCategoría\nFunda de silicona\t185\tAccesorios\nCargador rápido\t250\tAccesorios"}
          />
          {filas.length > 0 && (
            <>
              <div className="rounded-2xl bg-muted p-4">
                <p className="font-medium">
                  {filas.length} {filas.length === 1 ? w.item : w.items}
                  {ignoradas > 0 && <span className="font-normal text-muted-foreground">, {ignoradas} {ignoradas === 1 ? "fila sin nombre no se agrega" : "filas sin nombre no se agregan"}</span>}
                </p>
                <ul className="mt-2 grid gap-1 text-[15px]">
                  {filas.slice(0, 5).map((f, k) => (
                    <li key={k} className="flex justify-between gap-4">
                      <span className="min-w-0 flex-1 truncate">
                        {f.nombre}
                        {f.tallas && <span className="text-muted-foreground">, {f.tallas.length === 1 ? "talla" : "tallas"} {f.tallas.map((t) => t.nombre).join(", ")}</span>}
                      </span>
                      <span className={cn("shrink-0 tabular-nums", !f.precio && "text-destructive")}>{f.precio ? `Q${precioTexto(f.precio)}` : "Sin precio"}</span>
                    </li>
                  ))}
                  {filas.length > 5 && <li className="text-muted-foreground">y {filas.length - 5} más</li>}
                </ul>
              </div>
              {!menuEditado && <Interruptor etiqueta={`Quitar los ${w.items} de ejemplo`} activo={quitar} onCambio={setQuitar} />}
              {!conCategoria && (menuEditado || !quitar) && sitio.menu.length > 1 && (
                <Campo etiqueta={`Agregarlos a la ${w.seccion}`}>
                  {(id) => (
                    <Lista id={id} value={destino || sitio.menu[0].id} onChange={(e) => setDestino(e.target.value)}>
                      {sitio.menu.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre}
                        </option>
                      ))}
                    </Lista>
                  )}
                </Campo>
              )}
            </>
          )}
          {texto.trim() && !filas.length && <p className="text-[15px] text-destructive">No encontramos nombres en esa lista. Revisa que cada {w.item} esté en su propia fila.</p>}
        </div>
        <SheetFooter className="border-t px-5 py-4 pb-[calc(16px+env(safe-area-inset-bottom))] sm:px-7">
          <Button size="lg" disabled={!filas.length} onClick={agregar}>
            {filas.length ? `Agregar ${filas.length} ${filas.length === 1 ? w.item : w.items}` : "Agregar"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function EditorPlato({ sitio, abierto, cerrar, cambiarMenu }: { sitio: Sitio; abierto: { c: number; i: number } | null; cerrar: () => void; cambiarMenu: CambiarMenu }) {
  const escritorio = useEscritorio()
  const plato = abierto ? sitio.menu[abierto.c]?.items[abierto.i] : undefined
  const info = infoDe(sitio.plantilla)

  const editar = (cambios: Partial<Plato>) => {
    if (!abierto) return
    cambiarMenu((m) => m.map((c, k) => (k === abierto.c ? { ...c, items: c.items.map((p, j) => (j === abierto.i ? { ...p, ...cambios } : p)) } : c)))
  }
  const quitar = () => {
    if (!abierto) return
    cambiarMenu((m) => m.map((c, k) => (k === abierto.c ? { ...c, items: c.items.filter((_, j) => j !== abierto.i) } : c)))
    cerrar()
  }
  const terminar = () => {
    // Un plato nuevo que se queda sin nombre no se guarda.
    if (plato && !plato.nombre.trim()) quitar()
    else cerrar()
  }
  const moverA = (destino: number) => {
    if (!abierto || !plato || destino === abierto.c) return
    cambiarMenu((m) => m.map((c, k) => (k === abierto.c ? { ...c, items: c.items.filter((_, j) => j !== abierto.i) } : k === destino ? { ...c, items: [...c.items, plato] } : c)))
    cerrar()
  }

  return (
    <Sheet open={!!plato} onOpenChange={(v) => !v && terminar()}>
      <SheetContent side={escritorio ? "left" : "bottom"} velo="lg:bg-black/15" className={cn("gap-0 border-0 p-0", escritorio ? "w-full shadow-2xl sm:max-w-[500px]" : "max-h-[92dvh] rounded-t-[24px]")}>
        {plato && abierto && (
          <>
            <SheetHeader className="border-b px-5 pt-6 pb-4 sm:px-7">
              <SheetTitle className="pr-8 text-[24px] leading-tight tracking-[-0.025em]">{plato.nombre || "Plato nuevo"}</SheetTitle>
              <SheetDescription className="text-[15px]">Lo que cambies se ve al instante en tu página.</SheetDescription>
            </SheetHeader>
            <div className="grid gap-5 overflow-y-auto px-5 py-6 sm:px-7">
              <Campo etiqueta="Nombre">
                {(id) => <Input id={id} value={plato.nombre} maxLength={60} placeholder="Por ejemplo: Pepián de pollo" onChange={(e) => editar({ nombre: e.target.value })} autoFocus={!plato.nombre} />}
              </Campo>
              <Campo etiqueta="Descripción" ayuda="Opcional. Una línea con lo que lleva.">
                {(id) => <Textarea id={id} value={plato.desc ?? ""} maxLength={200} rows={2} placeholder="Con arroz y tortillas" onChange={(e) => editar({ desc: e.target.value })} />}
              </Campo>
              <Campo etiqueta="Precio">{(id) => <Precio id={id} valor={plato.precio} onCambio={(precio) => editar({ precio })} />}</Campo>
              <SubirFoto etiqueta="Foto" valor={plato.foto ?? ""} onCambio={(v) => editar({ foto: v })} />
              {sitio.plantilla === "chispa" && (
                <Campo etiqueta="Etiqueta" ayuda="Opcional. Una palabra que resalte, como Nuevo o Para 2.">
                  {(id) => <Input id={id} value={plato.etiqueta ?? ""} maxLength={24} placeholder="Nuevo" onChange={(e) => editar({ etiqueta: e.target.value })} />}
                </Campo>
              )}
              <Interruptor etiqueta="Destacar este plato" ayuda={info.destacar} activo={!!plato.destacado} onCambio={(v) => editar({ destacado: v })} />
              {sitio.menu.length > 1 && (
                <Campo etiqueta="Sección">
                  {(id) => (
                    <Lista id={id} value={abierto.c} onChange={(e) => moverA(Number(e.target.value))}>
                      {sitio.menu.map((c, k) => (
                        <option key={c.id} value={k}>
                          {c.nombre}
                        </option>
                      ))}
                    </Lista>
                  )}
                </Campo>
              )}
            </div>
            <SheetFooter className="flex-row justify-between gap-2 border-t px-5 py-4 pb-[calc(16px+env(safe-area-inset-bottom))] sm:px-7">
              <Button variant="ghost" onClick={quitar} className="text-destructive">
                <Trash2 />
                Borrar plato
              </Button>
              <Button onClick={terminar} size="lg">
                Listo
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
