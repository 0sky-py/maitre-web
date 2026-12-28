import { useState } from "react"
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ICONO_RAZON } from "@/tienda/iconos"
import { cn } from "@/lib/utils"
import { Bloque, Campo, Lista, SubirFoto, SubirFotos } from "./campos"
import { colorDeBorde, verFoto } from "./fotos"
import { ICONOS, deRopa } from "./normalizar"
import { AvisoEjemplo, Guias, Lanzamiento, Looks } from "./paso-ropa"
import { esTienda, palabras } from "./plantillas"
import type { DatosPlantilla, Lamina, PlantillaId, Razon, Sitio } from "./tipos"

type Props = { sitio: Sitio; datos: DatosPlantilla | null; cambiar: (fn: (s: Sitio) => Sitio) => void }

export function PasoNegocio({ sitio, datos, cambiar }: Props) {
  const ej = datos?.sitio
  const w = palabras(sitio)
  const tienda = esTienda(sitio)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <Bloque>
        <Campo etiqueta={`Nombre ${w.del}`} ayuda="Así aparece en grande en tu página y en la pestaña del navegador.">
          {(id) => (
            <Input id={id} value={sitio.nombre} maxLength={40} autoComplete="organization" placeholder={ej ? `Por ejemplo: ${ej.nombre}` : ""} onChange={(e) => cambiar((s) => ({ ...s, nombre: e.target.value }))} />
          )}
        </Campo>
        <Campo etiqueta="Una frase que la describa" ayuda={`${sitio.plantilla === "lona" ? "Sale en letras enormes en la portada: tres o cuatro palabras bastan." : "Opcional."} Mientras esté vacía, la vista previa muestra la del ejemplo.`}>
          {(id) => <Textarea id={id} value={sitio.eslogan} maxLength={160} rows={2} placeholder={ej?.eslogan} onChange={(e) => cambiar((s) => ({ ...s, eslogan: e.target.value }))} />}
        </Campo>
        <SubirFoto logo etiqueta="Logo" valor={sitio.logo} onCambio={(v) => cambiar((s) => ({ ...s, logo: v }))} ayuda="Opcional. Se ve mejor en PNG con fondo transparente." />
        {tienda && (
          <Campo etiqueta="Aviso de arriba" ayuda="Opcional. Una promoción, el envío gratis, un horario especial. Si lo dejas vacío, tu página sale sin aviso.">
            {(id) => <Input id={id} value={sitio.aviso ?? ""} maxLength={90} placeholder={ej?.aviso} onChange={(e) => cambiar((s) => ({ ...s, aviso: e.target.value || undefined }))} />}
          </Campo>
        )}
      </Bloque>

      {tienda ? (
        <>
          {sitio.plantilla === "lino" && <Looks sitio={sitio} ejemplo={ej?.looks ?? []} cambiar={cambiar} />}
          <Carrusel sitio={sitio} ejemplo={ej?.laminas ?? []} cambiar={cambiar} />
          {sitio.plantilla === "lona" && <Lanzamiento sitio={sitio} ejemplo={ej?.estreno} cambiar={cambiar} />}
          {deRopa(sitio) && <Guias sitio={sitio} ejemplo={ej?.guias ?? []} cambiar={cambiar} />}
          <Razones sitio={sitio} ejemplo={ej?.razones ?? []} cambiar={cambiar} />
        </>
      ) : (
        <Bloque titulo="Fotos">
          <SubirFoto
            etiqueta="Foto de portada"
            valor={sitio.portada}
            onCambio={(v) => cambiar((s) => ({ ...s, portada: v }))}
            ayuda={sitio.portada ? "Es la foto grande de arriba." : "Mientras no subas una, se ve la foto del ejemplo."}
            textoQuitar="Usar la del ejemplo"
          />
          {sitio.plantilla === "ceniza" && (
            <SubirFotos
              etiqueta="Fotos del lugar"
              tope={5}
              max={1200}
              valor={(sitio.galeria ?? []).map((f) => f.foto)}
              onCambio={(v) =>
                cambiar((s) => ({ ...s, galeria: v.map((foto) => (s.galeria ?? []).find((g) => g.foto === foto) ?? { foto, alt: `Foto de ${s.nombre || "el restaurante"}` }) }))
              }
              ayuda="Hasta cinco fotos de tu salón, tu cocina o tus platos. La primera sale más grande."
            />
          )}
        </Bloque>
      )}
    </div>
  )
}

const mover = <T,>(lista: T[], i: number, d: number) => {
  const c = [...lista]
  ;[c[i], c[i + d]] = [c[i + d], c[i]]
  return c
}

// ---------------------------------------------------------------- Carrusel de la portada

type Fotos = {
  titulo: string
  ayuda: string
  tope: number
  foto: string
  /** La foto va en vertical, así que la miniatura también. */
  alta?: boolean
  /** Campos que esta plantilla no usa. */
  sin?: ("texto" | "lado" | "fondo" | "foco")[]
  ej: [titulo: string, texto: string]
}
const CARRUSEL: Fotos = {
  titulo: "Carrusel",
  ayuda: "Las fotos grandes que pasan solas al entrar. Con dos o tres basta; si lo dejas vacío, se arma con tus productos destacados.",
  tope: 6,
  foto: "Horizontal, con el producto a un lado y fondo liso, se ve mejor.",
  ej: ["iPhone 17 Pro", "Ya está aquí, en naranja y en plata."],
}
/** Cada plantilla usa las fotos grandes a su manera. */
const FOTOS: Partial<Record<PlantillaId, Fotos>> = {
  lino: {
    titulo: "Fotos entre secciones",
    ayuda: "Una foto grande con su texto y su botón, para contar una colección o una tela. Son opcionales.",
    tope: 4,
    foto: "Vertical se ve mejor.",
    alta: true,
    sin: ["lado", "fondo"],
    ej: ["Hecha para el calor", "Lino que no se pega ni en abril."],
  },
  lona: {
    titulo: "Portada",
    ayuda: "Hasta tres fotos, una junto a la otra, con tu frase encima. Si lo dejas vacío, salen tus productos destacados.",
    tope: 3,
    foto: "Vertical, de la cintura para arriba. Si las tres tienen el mismo fondo, parecen una sola.",
    alta: true,
    sin: ["texto", "lado", "fondo"],
    ej: ["Sudadera Marea", ""],
  },
  seda: {
    titulo: "Portada y pasarela",
    ayuda: "La primera es la portada y las demás forman la pasarela, que aparece con dos o más.",
    tope: 8,
    foto: "De cuerpo entero. En la portada, el fondo blanco se funde con el color de la página.",
    alta: true,
    sin: ["lado", "fondo"],
    ej: ["Rubí", "Desde Q1,580"],
  },
}

function Carrusel({ sitio, ejemplo, cambiar }: Pick<Props, "sitio" | "cambiar"> & { ejemplo: Lamina[] }) {
  const f = FOTOS[sitio.plantilla] ?? CARRUSEL
  const [abierta, setAbierta] = useState("")
  const laminas = sitio.laminas ?? ejemplo
  const poner = (fn: (l: Lamina[]) => Lamina[]) => cambiar((s) => ({ ...s, laminas: fn(s.laminas ?? ejemplo) }))
  const editar = (id: string, c: Partial<Lamina>) => poner((l) => l.map((x) => (x.id === id ? { ...x, ...c } : x)))
  const deEjemplo = laminas.some((l) => /^[up]:/.test(l.foto))

  const agregar = () => {
    const id = "l" + Math.random().toString(36).slice(2, 8)
    poner((l) => [...l, { id, titulo: "", foto: "" }])
    setAbierta(id)
  }

  return (
    <Bloque
      titulo={f.titulo}
      ayuda={f.ayuda}
      accion={
        deEjemplo && (
          <Button type="button" variant="ghost" size="sm" className="-mr-2 shrink-0 text-muted-foreground" onClick={() => poner((l) => l.filter((x) => !/^[up]:/.test(x.foto)))}>
            Quitar las de ejemplo
          </Button>
        )
      }
    >
      {laminas.length > 0 && (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
          {laminas.map((l, i) => {
            const abre = abierta === l.id
            return (
              <li key={l.id} className="rounded-2xl bg-muted">
                <div className="flex items-center gap-1 p-2">
                  <button type="button" onClick={() => setAbierta(abre ? "" : l.id)} aria-expanded={abre} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    <span className={cn("block shrink-0 overflow-hidden", f.alta ? "h-16 w-12 rounded-lg" : "h-12 w-[76px] rounded-xl")} style={{ background: l.fondo ?? "#d9d9de" }}>
                      {l.foto && <img src={f.alta ? verFoto(l.foto, 140, 186) : verFoto(l.foto, 200, 126)} alt="" className="size-full object-cover" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{l.titulo || (l.foto ? "Sin título" : "Foto nueva")}</span>
                      {sitio.plantilla === "seda" && <span className="block text-[14px] text-muted-foreground">{i ? "En la pasarela" : "Es la portada"}</span>}
                    </span>
                    <ChevronDown className={cn("size-5 shrink-0 text-muted-foreground transition-transform", abre && "rotate-180")} />
                  </button>
                  <Button type="button" variant="ghost" size="icon" aria-label="Mover antes" disabled={i === 0} onClick={() => poner((x) => mover(x, i, -1))}>
                    <ArrowUp />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" aria-label="Mover después" disabled={i === laminas.length - 1} onClick={() => poner((x) => mover(x, i, 1))} className="max-sm:hidden">
                    <ArrowDown />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Quitar la foto ${l.titulo}`} onClick={() => poner((x) => x.filter((y) => y.id !== l.id))}>
                    <Trash2 />
                  </Button>
                </div>
                {abre && <EditorLamina l={l} f={f} sitio={sitio} editar={(c) => editar(l.id, c)} />}
              </li>
            )
          })}
        </ul>
      )}
      {laminas.length < f.tope && (
        <Button type="button" variant="secondary" onClick={agregar} className="justify-self-start">
          <Plus />
          Agregar foto
        </Button>
      )}
    </Bloque>
  )
}

function EditorLamina({ l, f, sitio, editar }: { l: Lamina; f: Fotos; sitio: Sitio; editar: (c: Partial<Lamina>) => void }) {
  const lado = l.lado ?? "izq"
  const usa = (x: "texto" | "lado" | "fondo" | "foco") => !f.sin?.includes(x)
  const conFoto = async (foto: string, ladoNuevo = lado) => {
    editar({ foto, lado: ladoNuevo })
    // El fondo toma el color del borde de la foto, para que se fundan.
    const fondo = usa("fondo") && foto.startsWith("data:") ? await colorDeBorde(foto, ladoNuevo) : ""
    if (fondo) editar({ fondo })
  }
  return (
    <div className="grid gap-5 px-4 pt-3 pb-5">
      <SubirFoto etiqueta="Foto" valor={l.foto} max={1800} alta={f.alta} onCambio={(v) => void conFoto(v)} ayuda={f.foto} />
      <Campo etiqueta="Título">{(id) => <Input id={id} value={l.titulo} maxLength={60} placeholder={f.ej[0]} onChange={(e) => editar({ titulo: e.target.value })} />}</Campo>
      {usa("texto") && <Campo etiqueta="Texto">{(id) => <Input id={id} value={l.texto ?? ""} maxLength={140} placeholder={f.ej[1]} onChange={(e) => editar({ texto: e.target.value })} />}</Campo>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo etiqueta={usa("lado") || sitio.plantilla === "lino" ? "El botón lleva a" : "Al tocarla lleva a"}>
          {(id) => (
            <Lista id={id} value={l.ir ?? ""} onChange={(e) => editar({ ir: e.target.value || undefined })}>
              <option value="">{usa("lado") || sitio.plantilla === "lino" ? "Sin botón" : "Ningún lado"}</option>
              <option value="todo">Todos los productos</option>
              <option value="ofertas">Ofertas</option>
              {sitio.plantilla === "silicio" && <option value="arma">Arma tu PC</option>}
              <optgroup label="Categorías">
                {sitio.menu.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Productos">
                {sitio.menu.flatMap((c) =>
                  c.items.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))
                )}
              </optgroup>
            </Lista>
          )}
        </Campo>
        {usa("lado") && (
          <Campo etiqueta="El texto va">
            {(id) => (
              <Lista id={id} value={lado} onChange={(e) => void conFoto(l.foto, e.target.value as "izq" | "der")}>
                <option value="izq">A la izquierda</option>
                <option value="der">A la derecha</option>
              </Lista>
            )}
          </Campo>
        )}
        {usa("fondo") && (
          <Campo etiqueta="Color de fondo" ayuda="Se toma de tu foto. Cámbialo si quieres otro.">
            {(id) => <input id={id} type="color" value={l.fondo ?? "#f5f5f7"} onChange={(e) => editar({ fondo: e.target.value })} className="h-12 w-full cursor-pointer rounded-xl border border-input bg-background p-1.5" />}
          </Campo>
        )}
        <Campo etiqueta="Qué parte de la foto se ve" ayuda="Si la foto no cabe entera, se recorta por los lados.">
          {(id) => <input id={id} type="range" min={0} max={100} step={2} value={l.foco ?? 50} onChange={(e) => editar({ foco: Number(e.target.value) })} className="h-12 w-full accent-[var(--foreground)]" />}
        </Campo>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Razones para comprar

const NOMBRE_ICONO: Record<string, string> = {
  garantia: "Garantía",
  envio: "Envío",
  cuotas: "Tarjeta",
  soporte: "Soporte",
  original: "Original",
  cambio: "Cambio",
  tienda: "Local",
  regalo: "Regalo",
  rayo: "Rapidez",
  herramienta: "Taller",
}

function Razones({ sitio, ejemplo, cambiar }: Pick<Props, "sitio" | "cambiar"> & { ejemplo: Razon[] }) {
  const razones = sitio.razones ?? ejemplo
  const poner = (fn: (r: Razon[]) => Razon[]) => cambiar((s) => ({ ...s, razones: fn(s.razones ?? ejemplo) }))
  const editar = (i: number, c: Partial<Razon>) => poner((r) => r.map((x, k) => (k === i ? { ...x, ...c } : x)))
  return (
    <Bloque titulo="Por qué comprarte a ti" ayuda="Garantía, cuotas, envíos. Deja solo lo que de verdad cumples.">
      {!sitio.razones && ejemplo.length > 0 && (
        <AvisoEjemplo usar={() => poner((r) => r)} quitar={() => poner(() => [])}>
          Estas son de ejemplo y no se publican. Cámbialas por las tuyas, o úsalas si todas son ciertas en tu tienda.
        </AvisoEjemplo>
      )}
      <ul className="grid gap-4">
        {razones.map((r, i) => {
          const I = ICONO_RAZON[r.icono] ?? ICONO_RAZON.original
          return (
            <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3">
              <label className="relative grid size-12 place-items-center rounded-xl bg-muted has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50">
                <span className="sr-only">Icono</span>
                <I className="size-5" strokeWidth={1.7} />
                <select value={r.icono} onChange={(e) => editar(i, { icono: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0">
                  {ICONOS.map((x) => (
                    <option key={x} value={x}>
                      {NOMBRE_ICONO[x]}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-2">
                <Input aria-label="Título" value={r.titulo} maxLength={50} placeholder="Garantía por escrito" onChange={(e) => editar(i, { titulo: e.target.value })} />
                <Input aria-label="Detalle" value={r.texto} maxLength={140} placeholder="12 meses en equipos nuevos." className="h-11 text-[15px]" onChange={(e) => editar(i, { texto: e.target.value })} />
              </div>
              <Button type="button" variant="ghost" size="icon" className="mt-1" aria-label={`Quitar ${r.titulo || "esta razón"}`} onClick={() => poner((x) => x.filter((_, k) => k !== i))}>
                <Trash2 />
              </Button>
            </li>
          )
        })}
      </ul>
      {razones.length < 6 && (
        <Button type="button" variant="secondary" className="justify-self-start" onClick={() => poner((r) => [...r, { icono: "original", titulo: "", texto: "" }])}>
          <Plus />
          Agregar razón
        </Button>
      )}
    </Bloque>
  )
}
