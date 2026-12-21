import { useState } from "react"
import { ArrowDown, ArrowUp, ChevronRight, ImageIcon, Plus, Star, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { waHref } from "@/lib/whatsapp"
import { cn } from "@/lib/utils"
import { Campo, Interruptor, SubirFoto } from "./campos"
import { verFoto } from "./fotos"
import { infoDe } from "./plantillas"
import type { Categoria, Plato, Sitio } from "./tipos"
import { useEscritorio } from "./vista"

type CambiarMenu = (fn: (menu: Categoria[]) => Categoria[]) => void

const uid = (pre: string) => pre + Math.random().toString(36).slice(2, 9)
const precioTexto = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2))

export function PasoMenu({ sitio, cambiarMenu }: { sitio: Sitio; cambiarMenu: CambiarMenu }) {
  const [abierto, setAbierto] = useState<{ c: number; i: number } | null>(null)
  const menu = sitio.menu
  const platos = menu.reduce((a, c) => a + c.items.length, 0)

  const mover = <T,>(lista: T[], i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= lista.length) return lista
    const copia = [...lista]
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
    return copia
  }

  const agregarPlato = (ci: number) => {
    cambiarMenu((m) => m.map((c, k) => (k === ci ? { ...c, items: [...c.items, { id: uid("p"), nombre: "", precio: 0 }] } : c)))
    setAbierto({ c: ci, i: menu[ci].items.length })
  }

  const vaciar = () => {
    if (!window.confirm("¿Vaciar el menú? Se borran todas las secciones y platos de ejemplo.")) return
    cambiarMenu(() => [{ id: uid("c"), nombre: "Menú", items: [] }])
  }

  const borrarSeccion = (ci: number) => {
    const c = menu[ci]
    if (c.items.length && !window.confirm(`¿Borrar la sección “${c.nombre}” con sus ${c.items.length} platos?`)) return
    cambiarMenu((m) => (m.length > 1 ? m.filter((_, k) => k !== ci) : [{ ...m[0], items: [] }]))
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex flex-col gap-3 rounded-2xl border bg-brass/10 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-pretty">
          Empezamos con el menú de ejemplo ({platos} platos) para que veas cómo queda. Cambia los platos por los tuyos o vacíalo y empieza desde cero.
        </p>
        <Button variant="outline" size="sm" className="shrink-0 bg-background" onClick={vaciar}>
          Vaciar menú
        </Button>
      </div>

      {menu.map((c, ci) => (
        <section key={c.id} className="rounded-2xl border bg-card/70 shadow-xs backdrop-blur-sm" aria-label={`Sección ${c.nombre}`}>
          <header className="flex items-center gap-1 border-b p-3 sm:gap-2 sm:p-4">
            <Input
              aria-label="Nombre de la sección"
              value={c.nombre}
              maxLength={40}
              className="font-serif text-lg font-medium"
              onChange={(e) => cambiarMenu((m) => m.map((x, k) => (k === ci ? { ...x, nombre: e.target.value } : x)))}
            />
            <Button variant="ghost" size="icon" aria-label="Subir la sección" disabled={ci === 0} onClick={() => cambiarMenu((m) => mover(m, ci, -1))}>
              <ArrowUp />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Bajar la sección" disabled={ci === menu.length - 1} onClick={() => cambiarMenu((m) => mover(m, ci, 1))}>
              <ArrowDown />
            </Button>
            <Button variant="ghost" size="icon" aria-label={`Borrar la sección ${c.nombre}`} onClick={() => borrarSeccion(ci)}>
              <Trash2 />
            </Button>
          </header>
          {sitio.plantilla === "bruma" && (
            <div className="px-3 pt-3 sm:px-4">
              <Input
                aria-label="Nota de la sección"
                value={c.nota ?? ""}
                maxLength={80}
                placeholder="Nota opcional, por ejemplo: Hasta las 12:00"
                onChange={(e) => cambiarMenu((m) => m.map((x, k) => (k === ci ? { ...x, nota: e.target.value } : x)))}
              />
            </div>
          )}
          {c.items.length > 0 ? (
            <ul className="divide-y">
              {c.items.map((p, i) => {
                const src = verFoto(p.foto, 96, 96)
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => setAbierto({ c: ci, i })}
                      className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors outline-none hover:bg-accent/60 focus-visible:bg-accent sm:px-4"
                    >
                      <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
                        {src ? <img src={src} alt="" className="size-full object-cover" loading="lazy" /> : <ImageIcon className="size-5" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{p.nombre || "Plato sin nombre"}</span>
                        {p.desc && <span className="block truncate text-sm text-muted-foreground">{p.desc}</span>}
                      </span>
                      {p.destacado && <Star className="size-4 shrink-0 fill-brass text-brass" aria-label="Destacado" />}
                      <span className="shrink-0 font-medium tabular-nums">Q{precioTexto(p.precio)}</span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="px-4 pt-4 text-sm text-muted-foreground">Esta sección todavía no tiene platos.</p>
          )}
          <div className="p-2 sm:p-3">
            <Button variant="ghost" onClick={() => agregarPlato(ci)}>
              <Plus />
              Agregar plato
            </Button>
          </div>
        </section>
      ))}

      <Button
        variant="outline"
        size="lg"
        onClick={() => cambiarMenu((m) => [...m, { id: uid("c"), nombre: "Nueva sección", items: [] }])}
        className="justify-self-start bg-background"
      >
        <Plus />
        Agregar sección
      </Button>

      <p className="text-sm text-muted-foreground">
        ¿Tienes tu menú en foto o en PDF?{" "}
        <a
          className="font-medium text-primary underline-offset-4 hover:underline"
          href={waHref("Hola, estoy armando mi página en Maître. Les mando mi menú para que lo pasen ellos.") ?? "#"}
          target="_blank"
          rel="noopener"
        >
          Mándanoslo por WhatsApp
        </a>{" "}
        y lo pasamos nosotros.
      </p>

      <EditorPlato sitio={sitio} abierto={abierto} cerrar={() => setAbierto(null)} cambiarMenu={cambiarMenu} />
    </div>
  )
}

function EditorPlato({
  sitio,
  abierto,
  cerrar,
  cambiarMenu,
}: {
  sitio: Sitio
  abierto: { c: number; i: number } | null
  cerrar: () => void
  cambiarMenu: CambiarMenu
}) {
  const escritorio = useEscritorio()
  const plato = abierto ? sitio.menu[abierto.c]?.items[abierto.i] : undefined
  const [precio, setPrecio] = useState<string | null>(null)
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
    setPrecio(null)
  }
  const moverA = (destino: number) => {
    if (!abierto || !plato || destino === abierto.c) return
    cambiarMenu((m) =>
      m.map((c, k) => (k === abierto.c ? { ...c, items: c.items.filter((_, j) => j !== abierto.i) } : k === destino ? { ...c, items: [...c.items, plato] } : c))
    )
    cerrar()
  }

  return (
    <Sheet open={!!plato} onOpenChange={(v) => !v && terminar()}>
      <SheetContent
        side={escritorio ? "right" : "bottom"}
        className={cn("gap-0 p-0", escritorio ? "w-full sm:max-w-md" : "max-h-[92dvh] rounded-t-2xl")}
      >
        {plato && abierto && (
          <>
            <SheetHeader className="border-b px-5 pt-5 pb-4">
              <SheetTitle className="font-serif text-xl font-medium">{plato.nombre || "Nuevo plato"}</SheetTitle>
              <SheetDescription>Lo que cambies se ve al instante en tu página.</SheetDescription>
            </SheetHeader>
            <div className="grid gap-5 overflow-y-auto px-5 py-5">
              <Campo etiqueta="Nombre">
                {(id) => <Input id={id} value={plato.nombre} maxLength={60} placeholder="Por ejemplo: Pepián de pollo" onChange={(e) => editar({ nombre: e.target.value })} autoFocus={!plato.nombre} />}
              </Campo>
              <Campo etiqueta="Descripción" ayuda="Opcional. Una línea con lo que lleva.">
                {(id) => <Textarea id={id} value={plato.desc ?? ""} maxLength={200} rows={2} placeholder="Con arroz y tortillas" onChange={(e) => editar({ desc: e.target.value })} />}
              </Campo>
              <Campo etiqueta="Precio">
                {(id) => (
                  <div className="flex">
                    <span className="inline-flex items-center rounded-l-md border border-r-0 bg-muted px-3 text-sm text-muted-foreground">Q</span>
                    <Input
                      id={id}
                      inputMode="decimal"
                      className="rounded-l-none"
                      value={precio ?? (plato.precio ? precioTexto(plato.precio) : "")}
                      placeholder="0"
                      onChange={(e) => {
                        const t = e.target.value.replace(",", ".").replace(/[^\d.]/g, "")
                        setPrecio(t)
                        const n = parseFloat(t)
                        editar({ precio: Number.isFinite(n) ? Math.round(n * 100) / 100 : 0 })
                      }}
                      onBlur={() => setPrecio(null)}
                    />
                  </div>
                )}
              </Campo>
              <SubirFoto etiqueta="Foto" valor={plato.foto ?? ""} onCambio={(v) => editar({ foto: v })} aspecto="aspect-[8/5]" />
              {sitio.plantilla === "chispa" && (
                <Campo etiqueta="Etiqueta" ayuda="Opcional. Una palabra que resalte, como Nuevo o Para 2.">
                  {(id) => <Input id={id} value={plato.etiqueta ?? ""} maxLength={24} placeholder="Nuevo" onChange={(e) => editar({ etiqueta: e.target.value })} />}
                </Campo>
              )}
              <Interruptor etiqueta="Destacar este plato" ayuda={info.destacar} activo={!!plato.destacado} onCambio={(v) => editar({ destacado: v })} />
              {sitio.menu.length > 1 && (
                <Campo etiqueta="Sección">
                  {(id) => (
                    <select
                      id={id}
                      value={abierto.c}
                      onChange={(e) => moverA(Number(e.target.value))}
                      className="h-11 w-full rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      {sitio.menu.map((c, k) => (
                        <option key={c.id} value={k}>
                          {c.nombre}
                        </option>
                      ))}
                    </select>
                  )}
                </Campo>
              )}
            </div>
            <SheetFooter className="flex-row justify-between gap-2 border-t px-5 py-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
              <Button variant="ghost" onClick={quitar} className="text-destructive hover:text-destructive">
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
