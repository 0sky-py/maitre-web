import { useRef, useState, type ClipboardEvent, type PointerEvent, type ReactNode } from "react"
import { ChevronDown, Plus, Trash2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Bloque, Campo, Interruptor, Lista, SubirFoto } from "./campos"
import { colorDeBorde, verFoto } from "./fotos"
import type { Estreno, Guia, Look, Punto, Sitio } from "./tipos"

// Lo que solo tienen las tiendas de ropa: fotos con prendas marcadas (Lino), guía de tallas y próximo lanzamiento (Lona).

type Cambiar = (fn: (s: Sitio) => Sitio) => void
const deEjemplo = (f: string) => /^[up]:/.test(f)

/** Lo del ejemplo se ve en la vista previa, pero no se publica hasta que la persona lo haga suyo. */
export function AvisoEjemplo({ children, usar, quitar, textoUsar = "Usar estas", textoQuitar = "Quitarlas" }: { children: ReactNode; usar: () => void; quitar: () => void; textoUsar?: string; textoQuitar?: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-100 px-4 py-3 text-[15px] leading-snug text-amber-950">
      <p className="min-w-0 flex-1 basis-60">{children}</p>
      <div className="flex gap-2">
        <Button type="button" size="sm" onClick={usar}>
          {textoUsar}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={quitar}>
          {textoQuitar}
        </Button>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Fotos con prendas marcadas

export function Looks({ sitio, ejemplo, cambiar }: { sitio: Sitio; ejemplo: Look[]; cambiar: Cambiar }) {
  const ids = new Set(sitio.menu.flatMap((c) => c.items.map((p) => p.id)))
  const base = ejemplo.filter((l) => l.puntos.some((q) => ids.has(q.p)))
  const looks = sitio.looks ?? base
  const [abierto, setAbierto] = useState("")
  const poner = (fn: (l: Look[]) => Look[]) => cambiar((s) => ({ ...s, looks: fn(s.looks ?? base) }))
  const editar = (id: string, c: Partial<Look>) => poner((l) => l.map((x) => (x.id === id ? { ...x, ...c } : x)))
  const agregar = () => {
    const id = "k" + Math.random().toString(36).slice(2, 8)
    poner((l) => [...l, { id, titulo: "", foto: "", puntos: [] }])
    setAbierto(id)
  }
  return (
    <Bloque
      titulo="Portada"
      ayuda="Una foto con varias prendas puestas. Tus clientes tocan la que les gusta y la agregan ahí mismo. Sin fotos, la portada se arma con tus productos destacados."
      accion={
        looks.some((l) => deEjemplo(l.foto)) && (
          <Button type="button" variant="ghost" size="sm" className="-mr-2 shrink-0 text-muted-foreground" onClick={() => poner((l) => l.filter((x) => !deEjemplo(x.foto)))}>
            Quitar las de ejemplo
          </Button>
        )
      }
    >
      {looks.length > 0 && (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
          {looks.map((l) => {
            const abre = abierto === l.id
            const validos = l.puntos.filter((q) => ids.has(q.p)).length
            return (
              <li key={l.id} className="rounded-2xl bg-muted">
                <div className="flex items-center gap-1 p-2">
                  <button type="button" onClick={() => setAbierto(abre ? "" : l.id)} aria-expanded={abre} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    <span className="block h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-secondary">{l.foto && <img src={verFoto(l.foto, 140, 186)} alt="" className="size-full object-cover" />}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{l.titulo || (l.foto ? "Sin título" : "Foto nueva")}</span>
                      <span className="block text-[14px] text-muted-foreground">{validos === 1 ? "1 prenda marcada" : `${validos} prendas marcadas`}</span>
                    </span>
                    <ChevronDown className={cn("size-5 shrink-0 text-muted-foreground transition-transform", abre && "rotate-180")} />
                  </button>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Quitar la foto ${l.titulo}`} onClick={() => poner((x) => x.filter((y) => y.id !== l.id))}>
                    <Trash2 />
                  </Button>
                </div>
                {abre && <EditorLook l={l} sitio={sitio} editar={(c) => editar(l.id, c)} />}
              </li>
            )
          })}
        </ul>
      )}
      {looks.length < 4 && (
        <Button type="button" variant="secondary" onClick={agregar} className="justify-self-start">
          <Plus />
          Agregar foto
        </Button>
      )}
    </Bloque>
  )
}

function EditorLook({ l, sitio, editar }: { l: Look; sitio: Sitio; editar: (c: Partial<Look>) => void }) {
  const caja = useRef<HTMLDivElement>(null)
  const [activo, setActivo] = useState(-1)
  const [agarrado, setAgarrado] = useState(-1)
  const productos = sitio.menu.flatMap((c) => c.items)
  const punto = (i: number, c: Partial<Punto>) => editar({ puntos: l.puntos.map((q, k) => (k === i ? { ...q, ...c } : q)) })
  const donde = (e: PointerEvent) => {
    const r = caja.current!.getBoundingClientRect()
    const pct = (v: number) => Math.round(Math.min(98, Math.max(2, v * 100)) * 10) / 10
    return { x: pct((e.clientX - r.left) / r.width), y: pct((e.clientY - r.top) / r.height) }
  }
  return (
    <div className="grid gap-5 px-4 pt-3 pb-5">
      <SubirFoto etiqueta="Foto" valor={l.foto} max={1800} alta onCambio={(v) => editar({ foto: v, ...(v ? {} : { puntos: [] }) })} ayuda="Vertical y de cuerpo completo se ve mejor." />
      <Campo etiqueta="Título">{(id) => <Input id={id} value={l.titulo} maxLength={60} placeholder="Mezclilla y playera blanca" onChange={(e) => editar({ titulo: e.target.value })} />}</Campo>
      {l.foto && (
        <div className="grid gap-3">
          <p className="text-[15px] font-medium">Toca cada prenda en la foto</p>
          <div
            ref={caja}
            className="relative mx-auto w-full max-w-80 cursor-crosshair overflow-hidden rounded-2xl select-none"
            onClick={(e) => {
              if (l.puntos.length >= 6 || (e.target as HTMLElement).closest("button")) return
              editar({ puntos: [...l.puntos, { ...donde(e as unknown as PointerEvent), p: "" }] })
              setActivo(l.puntos.length)
            }}
          >
            <img src={verFoto(l.foto, 800, 0)} alt="" draggable={false} className="block w-full" />
            {l.puntos.map((q, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Punto ${i + 1}: ${productos.find((p) => p.id === q.p)?.nombre ?? "sin prenda"}. Arrástralo para moverlo.`}
                className={cn("absolute grid size-9 -translate-1/2 cursor-grab touch-none place-items-center rounded-full text-[15px] font-semibold shadow-[0_1px_6px_rgba(0,0,0,0.35)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring", activo === i ? "bg-foreground text-background" : "bg-white text-black")}
                style={{ left: `${q.x}%`, top: `${q.y}%` }}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  setAgarrado(i)
                  setActivo(i)
                }}
                onPointerMove={(e) => agarrado === i && punto(i, donde(e))}
                onPointerUp={() => setAgarrado(-1)}
                onPointerCancel={() => setAgarrado(-1)}
                onKeyDown={(e) => {
                  const paso = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
                  if (!paso) return
                  e.preventDefault()
                  punto(i, { x: Math.min(98, Math.max(2, q.x + paso[0])), y: Math.min(98, Math.max(2, q.y + paso[1])) })
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
          {l.puntos.length > 0 && (
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
              {l.puntos.map((q, i) => {
                const p = productos.find((x) => x.id === q.p)
                return (
                  <li key={i} className="flex items-start gap-2.5" onFocus={() => setActivo(i)}>
                    <span className={cn("mt-1.5 grid size-9 shrink-0 place-items-center rounded-full text-[15px] font-semibold", activo === i ? "bg-foreground text-background" : "bg-background")} aria-hidden="true">
                      {i + 1}
                    </span>
                    <div className="grid min-w-0 flex-1 gap-2">
                      <Lista aria-label={`Prenda del punto ${i + 1}`} value={p ? q.p : ""} onChange={(e) => punto(i, { p: e.target.value, color: undefined })} className={cn(!p && "border-foreground")}>
                        <option value="">¿Qué prenda es?</option>
                        {sitio.menu.map((c) => (
                          <optgroup key={c.id} label={c.nombre}>
                            {c.items.map((x) => (
                              <option key={x.id} value={x.id}>
                                {x.nombre}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </Lista>
                      {(p?.colores?.length ?? 0) > 1 && (
                        <Lista aria-label={`Color de ${p!.nombre}`} value={q.color ?? p!.colores![0].nombre} onChange={(e) => punto(i, { color: e.target.value })}>
                          {p!.colores!.map((c) => (
                            <option key={c.nombre}>{c.nombre}</option>
                          ))}
                        </Lista>
                      )}
                    </div>
                    <Button type="button" variant="ghost" size="icon" className="mt-1" aria-label={`Quitar el punto ${i + 1}`} onClick={() => editar({ puntos: l.puntos.filter((_, k) => k !== i) })}>
                      <Trash2 />
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- Guía de tallas

const FILAS = 24
const COLUMNAS = 8
const NUEVA: Guia = {
  nombre: "",
  filas: [
    ["Talla", "Busto", "Cintura", "Cadera"],
    ["S", "", "", ""],
    ["M", "", "", ""],
    ["L", "", "", ""],
  ],
}

/** Una hoja chica: se escribe en cada casilla o se pega un bloque copiado de Excel. */
export function Guias({ sitio, ejemplo, cambiar }: { sitio: Sitio; ejemplo: Guia[]; cambiar: Cambiar }) {
  const guias = sitio.guias ?? ejemplo
  const [k, setK] = useState(0)
  const poner = (fn: (g: Guia[]) => Guia[]) => cambiar((s) => ({ ...s, guias: fn(s.guias ?? ejemplo) }))
  const i = Math.min(k, guias.length - 1)
  const g = guias[i]
  const editar = (c: Partial<Guia>) => poner((l) => l.map((x, n) => (n === i ? { ...x, ...c } : x)))
  const ancho = g ? Math.max(...g.filas.map((f) => f.length)) : 0
  const celda = (f: number, c: number, v: string) => editar({ filas: g.filas.map((x, y) => (y === f ? Array.from({ length: ancho }, (_, z) => (z === c ? v : (x[z] ?? ""))) : x)) })
  const pegar = (e: ClipboardEvent, f0: number, c0: number) => {
    const t = e.clipboardData.getData("text/plain").replace(/\r/g, "").replace(/\n+$/, "")
    if (!/[\t\n]/.test(t)) return
    e.preventDefault()
    const bloque = t.split("\n").map((l) => l.split("\t").map((x) => x.trim().slice(0, 24)))
    const alto = Math.min(FILAS, Math.max(g.filas.length, f0 + bloque.length))
    const largo = Math.min(COLUMNAS, Math.max(ancho, c0 + Math.max(...bloque.map((x) => x.length))))
    editar({ filas: Array.from({ length: alto }, (_, y) => Array.from({ length: largo }, (_, x) => bloque[y - f0]?.[x - c0] ?? g.filas[y]?.[x] ?? "")) })
  }
  const agregar = () => {
    poner((l) => [...l, { ...NUEVA, nombre: l.length ? `Tabla ${l.length + 1}` : "Ropa" }])
    setK(guias.length)
  }
  const casilla = "h-11 w-full min-w-0 rounded-lg border border-transparent bg-muted px-2.5 text-[15px] outline-none focus:border-foreground focus:bg-background"
  return (
    <Bloque titulo="Guía de tallas" ayuda="Sale junto a las tallas de cada prenda. Con las medidas a la mano, te preguntan menos y te devuelven menos.">
      {!sitio.guias && ejemplo.length > 0 && (
        <AvisoEjemplo usar={() => poner((l) => l)} quitar={() => poner(() => [])}>
          Estas medidas son de ejemplo y no se publican. Compáralas con tu ropa y cámbialas por las tuyas.
        </AvisoEjemplo>
      )}
      {guias.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Tablas">
          {guias.map((x, n) => (
            <Button key={n} type="button" size="sm" variant={n === i ? "default" : "secondary"} aria-pressed={n === i} onClick={() => setK(n)}>
              {x.nombre || "Sin nombre"}
            </Button>
          ))}
        </div>
      )}
      {g && (
        <>
          <div className="flex items-end gap-2">
            <Campo etiqueta="Nombre de la tabla" className="flex-1">
              {(id) => <Input id={id} value={g.nombre} maxLength={40} placeholder="Mujer, pantalones, zapatos" onChange={(e) => editar({ nombre: e.target.value })} />}
            </Campo>
            <Button type="button" variant="ghost" size="icon" className="mb-1" aria-label={`Quitar la tabla ${g.nombre}`} onClick={() => (poner((l) => l.filter((_, n) => n !== i)), setK(0))}>
              <Trash2 />
            </Button>
          </div>
          <div className="-mx-5 overflow-x-auto px-5 sm:-mx-7 sm:px-7">
            <table className="w-full border-separate border-spacing-1" style={{ minWidth: ancho * 114 + 40 }}>
              <thead>
                <tr>
                  {Array.from({ length: ancho }, (_, c) => (
                    <th key={c} scope="col" className="p-0">
                      <span className="relative block">
                        <input aria-label={`Título de la columna ${c + 1}`} value={g.filas[0][c] ?? ""} maxLength={24} placeholder={c ? "Medida" : "Talla"} onChange={(e) => celda(0, c, e.target.value)} onPaste={(e) => pegar(e, 0, c)} className={cn(casilla, "bg-transparent font-medium", c && "pr-8")} />
                        {c > 0 && ancho > 2 && (
                          <button type="button" aria-label={`Quitar la columna ${g.filas[0][c] || c + 1}`} onClick={() => editar({ filas: g.filas.map((f) => f.filter((_, x) => x !== c)) })} className="absolute top-1/2 right-0.5 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:text-foreground">
                            <X className="size-3.5" />
                          </button>
                        )}
                      </span>
                    </th>
                  ))}
                  <td className="w-9" />
                </tr>
              </thead>
              <tbody>
                {g.filas.slice(1).map((f, y) => (
                  <tr key={y}>
                    {Array.from({ length: ancho }, (_, c) => (
                      <td key={c} className="p-0">
                        <input aria-label={`${g.filas[0][c] || `Columna ${c + 1}`}, ${f[0] || `fila ${y + 1}`}`} value={f[c] ?? ""} maxLength={24} placeholder={c ? "84 a 88 cm" : "S"} onChange={(e) => celda(y + 1, c, e.target.value)} onPaste={(e) => pegar(e, y + 1, c)} className={cn(casilla, !c && "font-semibold")} />
                      </td>
                    ))}
                    <td className="p-0">
                      {g.filas.length > 2 && (
                        <button type="button" aria-label={`Quitar la talla ${f[0] || y + 1}`} onClick={() => editar({ filas: g.filas.filter((_, n) => n !== y + 1) })} className="grid size-9 place-items-center rounded-full text-muted-foreground hover:text-foreground">
                          <X className="size-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {g.filas.length < FILAS && (
              <Button type="button" variant="secondary" size="sm" onClick={() => editar({ filas: [...g.filas, Array.from({ length: ancho }, () => "")] })}>
                <Plus />
                Talla
              </Button>
            )}
            {ancho < COLUMNAS && (
              <Button type="button" variant="secondary" size="sm" onClick={() => editar({ filas: g.filas.map((f, y) => [...f, ...Array.from({ length: ancho - f.length + 1 }, () => (y ? "" : ""))]) })}>
                <Plus />
                Medida
              </Button>
            )}
            <p className="text-[14px] text-muted-foreground">También puedes pegarla de Excel.</p>
          </div>
        </>
      )}
      {guias.length < 4 && (
        <Button type="button" variant="secondary" onClick={agregar} className="justify-self-start">
          <Plus />
          {guias.length ? "Agregar otra tabla" : "Crear la guía"}
        </Button>
      )}
    </Bloque>
  )
}

// ---------------------------------------------------------------- Próximo lanzamiento

/** El próximo sábado a las 10 de la mañana, hora de Guatemala. */
function sabado() {
  const d = new Date(Date.now() - 6 * 3600e3)
  d.setUTCDate(d.getUTCDate() + ((6 - d.getUTCDay() + 7) % 7 || 7))
  return `${d.toISOString().slice(0, 10)}T10:00`
}

export function Lanzamiento({ sitio, ejemplo, cambiar }: { sitio: Sitio; ejemplo?: Estreno | null; cambiar: Cambiar }) {
  const e = sitio.estreno
  const poner = (x: Estreno | null) => cambiar((s) => ({ ...s, estreno: x }))
  const editar = (c: Partial<Estreno>) => cambiar((s) => (s.estreno ? { ...s, estreno: { ...s.estreno, ...c } } : s))
  const nuevo = () => poner({ titulo: "", fecha: sabado(), foto: ejemplo?.foto ?? "", ...(ejemplo?.fondo ? { fondo: ejemplo.fondo } : {}) })
  const paso = !!e && Date.parse(`${e.fecha}:00-06:00`) < Date.now()
  return (
    <Bloque titulo="Próximo lanzamiento" ayuda="Una cuenta regresiva en la portada, con un botón para que te pidan que les avises por WhatsApp.">
      {e === undefined && ejemplo && (
        <AvisoEjemplo usar={nuevo} quitar={() => poner(null)} textoUsar="Crear el mío" textoQuitar="Quitarlo">
          El que se ve ahora es de ejemplo y no se publica.
        </AvisoEjemplo>
      )}
      {(e || e === null) && <Interruptor etiqueta="Mostrarlo en la portada" activo={!!e} onCambio={(v) => (v ? nuevo() : poner(null))} />}
      {e && (
        <>
          <Campo etiqueta="Qué sale">{(id) => <Input id={id} value={e.titulo} maxLength={60} placeholder="Jordan 4 negro y rojo" onChange={(x) => editar({ titulo: x.target.value })} />}</Campo>
          <Campo etiqueta="Cuándo" ayuda={paso ? "Esa fecha ya pasó: en tu página dice que ya salió." : "En hora de Guatemala."}>
            {(id) => <Input id={id} type="datetime-local" value={e.fecha} onChange={(x) => x.target.value && editar({ fecha: x.target.value.slice(0, 16) })} className="hora max-w-72" />}
          </Campo>
          <Campo etiqueta="Texto" ayuda="Opcional. Si lo dejas vacío, dice el día y la hora.">
            {(id) => <Input id={id} value={e.texto ?? ""} maxLength={160} placeholder="Solo 24 pares. Uno por persona." onChange={(x) => editar({ texto: x.target.value || undefined })} />}
          </Campo>
          <SubirFoto
            etiqueta="Foto"
            valor={e.foto}
            max={1600}
            alta
            onCambio={(foto) => {
              editar({ foto })
              // El fondo toma el color del borde de la foto, para que se fundan.
              if (foto.startsWith("data:")) void colorDeBorde(foto).then((fondo) => fondo && editar({ fondo }))
            }}
            ayuda="Con fondo de un solo color se funde con la página."
          />
          <Campo etiqueta="Color de fondo" ayuda="Se toma de tu foto. Cámbialo si quieres otro.">
            {(id) => <input id={id} type="color" value={e.fondo ?? "#dcda45"} onChange={(x) => editar({ fondo: x.target.value })} className="h-12 w-full max-w-72 cursor-pointer rounded-xl border border-input bg-background p-1.5" />}
          </Campo>
        </>
      )}
    </Bloque>
  )
}
