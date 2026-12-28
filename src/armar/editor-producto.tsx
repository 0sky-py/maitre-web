import type { ReactNode } from "react"
import { Copy, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { tallasDe } from "@/tienda/util"
import { Campo, Interruptor, Lista, Precio, SubirFotos } from "./campos"
import { tonoDe } from "./colores"
import { deRopa } from "./normalizar"
import { uid, type CambiarMenu } from "./paso-menu"
import { infoDe } from "./plantillas"
import { TallasProducto } from "./tallas-producto"
import type { Color, Dato, Grupo, PlantillaId, Plato, Sitio } from "./tipos"
import { useEscritorio } from "./vista"

type Lugar = { c: number; i: number }

/** Los datos de la ficha que más sirven en cada tienda de ropa; se agregan de un toque. */
const DATOS: Partial<Record<PlantillaId, string[]>> = {
  lino: ["Tela", "Corte", "Cuidado", "Largo"],
  lona: ["Material", "Corte", "Horma", "Peso"],
  seda: ["Ocasión", "Tela", "Corte", "Largo"],
}
const EJEMPLO: Partial<Record<PlantillaId, [nombre: string, desc: string, marca: string]>> = {
  lino: ["Camisa de lino", "Amplia y fresca, con botones de concha.", "Tu marca"],
  lona: ["Dunk Low azul", "Piel blanca con azul y suela de goma.", "Nike"],
  seda: ["Vestido Brisa", "Satén ligero con falda de vuelo completo.", "Tu marca"],
}

export function EditorProducto({ sitio, abierto, abrir, cambiarMenu }: { sitio: Sitio; abierto: Lugar | null; abrir: (x: Lugar | null) => void; cambiarMenu: CambiarMenu }) {
  const escritorio = useEscritorio()
  const p = abierto ? sitio.menu[abierto.c]?.items[abierto.i] : undefined
  const info = infoDe(sitio.plantilla)

  const editar = (cambios: Partial<Plato>) => {
    if (!abierto) return
    cambiarMenu((m) => m.map((c, k) => (k === abierto.c ? { ...c, items: c.items.map((x, j) => (j === abierto.i ? { ...x, ...cambios } : x)) } : c)))
  }
  const quitar = () => {
    if (!abierto) return
    const { c: ci, i } = abierto
    abrir(null)
    cambiarMenu((m) => m.map((c, k) => (k === ci ? { ...c, items: c.items.filter((_, j) => j !== i) } : c)))
  }
  const terminar = () => (p && !p.nombre.trim() ? quitar() : abrir(null))
  const duplicar = () => {
    if (!abierto || !p) return
    const { c: ci, i } = abierto
    const copia: Plato = { ...(JSON.parse(JSON.stringify(p)) as Plato), id: uid("p"), nombre: `${p.nombre} (copia)`.slice(0, 90), destacado: false }
    cambiarMenu((m) => m.map((c, k) => (k === ci ? { ...c, items: [...c.items.slice(0, i + 1), copia, ...c.items.slice(i + 1)] } : c)))
    abrir({ c: ci, i: i + 1 })
  }
  const moverA = (destino: number) => {
    if (!abierto || !p || destino === abierto.c) return
    const { c: ci, i } = abierto
    abrir(null)
    cambiarMenu((m) => m.map((c, k) => (k === ci ? { ...c, items: c.items.filter((_, j) => j !== i) } : k === destino ? { ...c, items: [...c.items, p] } : c)))
  }

  // Todas las fotos del producto, la principal primero.
  const fotos = p ? [p.foto, ...(p.fotos ?? [])].filter((x): x is string => !!x) : []
  const colores = p?.colores ?? []
  const grupos = p?.grupos ?? []
  const ficha = p?.ficha ?? []
  const ropa = deRopa(sitio)
  const tallas = ropa && p ? tallasDe(p) : undefined
  const [ejNombre, ejDesc, ejMarca] = EJEMPLO[sitio.plantilla] ?? ["iPhone 17 Pro", "Tres cámaras de 48 MP y batería para todo el día.", "Apple"]
  const color = (k: number, c: Partial<Color>) => editar({ colores: colores.map((x, j) => (j === k ? { ...x, ...c } : x)) })
  const grupo = (k: number, c: Partial<Grupo>) => editar({ grupos: grupos.map((x, j) => (j === k ? { ...x, ...c } : x)) })
  const dato = (k: number, c: Partial<Dato>) => editar({ ficha: ficha.map((x, j) => (j === k ? { ...x, ...c } : x)) })

  return (
    <Sheet open={!!p} onOpenChange={(v) => !v && terminar()}>
      <SheetContent side={escritorio ? "left" : "bottom"} velo="lg:bg-black/15" className={cn("gap-0 border-0 p-0", escritorio ? "w-full shadow-2xl sm:max-w-[540px]" : "h-[94dvh] rounded-t-[24px]")} onOpenAutoFocus={(e) => p?.nombre && e.preventDefault()}>
        {p && abierto && (
          <>
            <SheetHeader className="border-b px-5 pt-6 pb-4 sm:px-7">
              <SheetTitle className="pr-8 text-[24px] leading-tight tracking-[-0.025em]">{p.nombre || "Producto nuevo"}</SheetTitle>
              <SheetDescription className="text-[15px]">{escritorio ? "Lo que cambies se ve al instante en el teléfono." : "Se guarda solo mientras escribes."}</SheetDescription>
            </SheetHeader>

            <div className="grid flex-1 content-start gap-6 overflow-y-auto px-5 py-6 sm:px-7">
              <Campo etiqueta="Nombre">{(id) => <Input id={id} value={p.nombre} maxLength={90} placeholder={ejNombre} onChange={(e) => editar({ nombre: e.target.value })} autoFocus={!p.nombre} />}</Campo>
              <div className="grid grid-cols-2 gap-4">
                <Campo etiqueta="Precio">{(id) => <Precio id={id} valor={p.precio} onCambio={(precio) => editar({ precio })} />}</Campo>
                <Campo etiqueta="Precio anterior" ayuda={p.antes && p.antes <= p.precio ? "Tiene que ser mayor que el precio de hoy." : "Solo si está en oferta."}>
                  {(id) => <Precio id={id} vacio="" valor={p.antes} onCambio={(antes) => editar({ antes: antes || undefined })} />}
                </Campo>
              </div>
              <SubirFotos etiqueta="Fotos" tope={8} valor={fotos} onCambio={(v) => editar({ foto: v[0] ?? "", fotos: v.slice(1) })} ayuda={`${ropa ? "Verticales, de cuerpo completo," : "Cuadradas"} se ven mejor. Toca una para ponerla de principal.`} />
              <Campo etiqueta="Descripción" ayuda="Opcional. Una o dos frases: qué es y para quién.">
                {(id) => <Textarea id={id} value={p.desc ?? ""} maxLength={600} rows={2} placeholder={ejDesc} onChange={(e) => editar({ desc: e.target.value })} />}
              </Campo>
              <div className="grid grid-cols-2 gap-4">
                <Campo etiqueta="Marca" ayuda={ropa ? "Opcional. Sirve para filtrar." : undefined}>
                  {(id) => <Input id={id} value={p.marca ?? ""} maxLength={30} placeholder={ejMarca} onChange={(e) => editar({ marca: e.target.value })} />}
                </Campo>
                {/* Con tallas, las unidades se escriben en cada una. */}
                {!tallas && (
                  <Campo etiqueta="Existencias" ayuda="Vacío: no se muestra. 0: agotado.">
                    {(id) => (
                      <Input
                        id={id}
                        inputMode="numeric"
                        value={p.quedan ?? ""}
                        onChange={(e) => {
                          const t = e.target.value.replace(/\D/g, "").slice(0, 5)
                          editar({ quedan: t === "" ? undefined : Number(t) })
                        }}
                      />
                    )}
                  </Campo>
                )}
              </div>
              {ropa && <TallasProducto p={p} plantilla={sitio.plantilla} editar={editar} />}

              <Parte
                titulo="Colores"
                ayuda="Con sus propias fotos: al tocar el color, cambia la foto."
                agregar="Agregar color"
                tope={colores.length >= 12}
                onAgregar={() => editar({ colores: [...colores, { nombre: "", hex: "#1d1d1f" }] })}
              >
                {colores.map((c, k) => (
                  <div key={k} className="grid gap-3 rounded-2xl bg-muted p-3">
                    <div className="flex items-center gap-2.5">
                      <label className="relative size-11 shrink-0 cursor-pointer rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.15)] has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50" style={{ background: c.hex }}>
                        <span className="sr-only">Tono de {c.nombre || "este color"}</span>
                        <input type="color" value={c.hex} onChange={(e) => color(k, { hex: e.target.value })} className="absolute inset-0 size-full cursor-pointer opacity-0" />
                      </label>
                      <Input
                        aria-label="Nombre del color"
                        value={c.nombre}
                        maxLength={30}
                        placeholder="Azul marino"
                        className="h-11"
                        onChange={(e) => {
                          const nombre = e.target.value
                          // El tono se adivina por el nombre, mientras no se haya cambiado a mano.
                          const previo = tonoDe(c.nombre) ?? "#1d1d1f"
                          const nuevo = tonoDe(nombre)
                          color(k, { nombre, ...(nuevo && c.hex === previo ? { hex: nuevo } : {}) })
                        }}
                      />
                      <Button type="button" variant="ghost" size="icon" aria-label={`Quitar ${c.nombre || "el color"}`} onClick={() => editar({ colores: colores.filter((_, j) => j !== k) })}>
                        <Trash2 />
                      </Button>
                    </div>
                    <SubirFotos chica etiqueta={`Fotos en ${c.nombre.toLowerCase() || "este color"}`} tope={5} valor={c.fotos ?? []} onCambio={(v) => color(k, { fotos: v })} />
                  </div>
                ))}
              </Parte>

              <Parte
                titulo={ropa ? "Otras opciones" : "Opciones"}
                ayuda={ropa ? "El largo, un bordado con tu nombre. Cada una puede sumar al precio." : "Tallas, capacidades, medidas. Cada una puede sumar al precio."}
                agregar="Agregar opciones"
                tope={grupos.length >= 4}
                onAgregar={() => editar({ grupos: [...grupos, { nombre: grupos.length || ropa ? "" : "Talla", opciones: [{ nombre: "" }] }] })}
              >
                {grupos.map((g, k) => g !== tallas && (
                  <div key={k} className="grid gap-2.5 rounded-2xl bg-muted p-3">
                    <div className="flex items-center gap-2">
                      <Input aria-label="Nombre del grupo" value={g.nombre} maxLength={30} placeholder={ropa ? "Largo" : "Almacenamiento"} className="h-11 font-medium" onChange={(e) => grupo(k, { nombre: e.target.value })} />
                      <Button type="button" variant="ghost" size="icon" aria-label={`Quitar ${g.nombre || "el grupo"}`} onClick={() => editar({ grupos: grupos.filter((_, j) => j !== k) })}>
                        <Trash2 />
                      </Button>
                    </div>
                    {g.opciones.map((o, n) => (
                      <div key={n} className="grid grid-cols-[minmax(0,1fr)_118px_auto] items-center gap-2 pl-3">
                        <Input
                          aria-label={`Opción ${n + 1}`}
                          value={o.nombre}
                          maxLength={40}
                          placeholder={ropa ? (n ? "Largo" : "Normal") : n ? "512 GB" : "256 GB"}
                          className="h-11"
                          onChange={(e) => grupo(k, { opciones: g.opciones.map((x, j) => (j === n ? { ...x, nombre: e.target.value } : x)) })}
                        />
                        <label className="relative">
                          <span className="sr-only">Suma al precio</span>
                          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[15px] text-muted-foreground">+Q</span>
                          <Input
                            inputMode="numeric"
                            value={o.mas || ""}
                            placeholder="0"
                            className="h-11 pl-10 tabular-nums"
                            onChange={(e) => {
                              const mas = Number(e.target.value.replace(/\D/g, "").slice(0, 7)) || undefined
                              grupo(k, { opciones: g.opciones.map((x, j) => (j === n ? { ...x, mas } : x)) })
                            }}
                          />
                        </label>
                        <Button type="button" variant="ghost" size="icon" aria-label={`Quitar ${o.nombre || "la opción"}`} onClick={() => grupo(k, { opciones: g.opciones.filter((_, j) => j !== n) })}>
                          <Trash2 />
                        </Button>
                      </div>
                    ))}
                    {g.opciones.length < 16 && (
                      <Button type="button" variant="ghost" size="sm" className="justify-self-start" onClick={() => grupo(k, { opciones: [...g.opciones, { nombre: "" }] })}>
                        <Plus />
                        Otra opción
                      </Button>
                    )}
                  </div>
                ))}
              </Parte>

              <Parte
                titulo={ropa ? "Detalles" : "Ficha técnica"}
                ayuda={
                  sitio.plantilla === "seda"
                    ? "La Ocasión hace que salga en “¿A dónde vas?”. Puedes poner varias: Boda, graduación y gala."
                    : sitio.plantilla === "silicio"
                    ? "Sirve para los filtros y el comparador. Para Arma tu PC usa estos datos: Socket (AM5), Memoria (DDR5), Consumo (320 W) y Potencia (850 W)."
                    : "Sirve para los filtros y el buscador."
                }
                agregar="Agregar dato"
                tope={ficha.length >= 24}
                onAgregar={() => editar({ ficha: [...ficha, { t: "", v: "" }] })}
                rapidos={DATOS[sitio.plantilla]?.filter((t) => !ficha.some((d) => d.t.trim().toLowerCase() === t.toLowerCase()))}
                onRapido={(t) => editar({ ficha: [...ficha, { t, v: "" }] })}
              >
                {ficha.map((d, k) => (
                  <div key={k} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_auto] items-center gap-2">
                    <Input aria-label="Dato" value={d.t} maxLength={40} placeholder={ropa ? "Tela" : "Pantalla"} className="h-11" onChange={(e) => dato(k, { t: e.target.value })} />
                    <Input aria-label="Valor" value={d.v} maxLength={120} placeholder={/^ocasi/i.test(d.t) ? "Boda, graduación y gala" : ropa ? "Lino y algodón" : "6.3 pulgadas"} className="h-11" onChange={(e) => dato(k, { v: e.target.value })} />
                    <Button type="button" variant="ghost" size="icon" aria-label={`Quitar ${d.t || "el dato"}`} onClick={() => editar({ ficha: ficha.filter((_, j) => j !== k) })}>
                      <Trash2 />
                    </Button>
                  </div>
                ))}
              </Parte>

              <div className="grid gap-5 border-t pt-6">
                <Interruptor etiqueta="Destacar" ayuda={info.destacar} activo={!!p.destacado} onCambio={(v) => editar({ destacado: v })} />
                <Campo etiqueta="Etiqueta" ayuda={`Opcional. Una palabra que resalte, como Nuevo o ${ropa ? "Última talla" : "Reacondicionado"}.`}>
                  {(id) => <Input id={id} value={p.etiqueta ?? ""} maxLength={24} placeholder="Nuevo" onChange={(e) => editar({ etiqueta: e.target.value })} />}
                </Campo>
                {sitio.menu.length > 1 && (
                  <Campo etiqueta="Categoría">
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
            </div>

            <SheetFooter className="mt-0 flex-row items-center gap-1 border-t px-5 py-4 pb-[calc(16px+env(safe-area-inset-bottom))] sm:px-7">
              <Button variant="ghost" onClick={quitar} className="-ml-3 text-destructive">
                <Trash2 />
                Borrar
              </Button>
              <Button variant="ghost" onClick={duplicar} disabled={!p.nombre.trim()}>
                <Copy />
                Duplicar
              </Button>
              <Button onClick={terminar} size="lg" className="ml-auto">
                Listo
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function Parte({
  titulo,
  ayuda,
  agregar,
  tope,
  onAgregar,
  rapidos = [],
  onRapido,
  children,
}: {
  titulo: string
  ayuda: string
  agregar: string
  tope: boolean
  onAgregar: () => void
  /** Nombres que se agregan de un toque. */
  rapidos?: string[]
  onRapido?: (t: string) => void
  children: ReactNode
}) {
  return (
    <section className="grid gap-3 border-t pt-6">
      <div className="grid gap-1">
        <h3 className="text-[17px] font-semibold">{titulo}</h3>
        <p className="text-[14px] leading-snug text-pretty text-muted-foreground">{ayuda}</p>
      </div>
      {children}
      {!tope && (
        <div className="flex flex-wrap gap-2">
          {rapidos.map((t) => (
            <Button key={t} type="button" variant="secondary" size="sm" onClick={() => onRapido?.(t)}>
              <Plus />
              {t}
            </Button>
          ))}
          <Button type="button" variant={rapidos.length ? "ghost" : "secondary"} size="sm" onClick={onAgregar}>
            {!rapidos.length && <Plus />}
            {rapidos.length ? "Otro dato" : agregar}
          </Button>
        </div>
      )}
    </section>
  )
}
