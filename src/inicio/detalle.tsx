import { useEffect, useRef, useState, type ReactNode } from "react"
import useEmblaCarousel from "embla-carousel-react"
import { CircleCheck, Search, ShoppingBag, TriangleAlert } from "lucide-react"

import { verFoto } from "@/armar/fotos"
import { cargarPlantilla } from "@/armar/plantillas"
import type { Sitio } from "@/armar/tipos"
import { Flecha } from "@/componentes/repisa"
import { Button } from "@/components/ui/button"
import { QR } from "@/components/qr"
import { quetzales } from "@/data"
import { RAIZ } from "@/lib/marca"
import { cn } from "@/lib/utils"
import { buscar, dinero, todos } from "@/tienda/util"
import { Telefono } from "@/componentes/equipos"
import { techo, vista } from "./vistas"

const COLORES = [
  { nombre: "Naranja", hex: "#e0793a", foto: "u:1764746250417-2cc103a45a56" },
  { nombre: "Plata", hex: "#dcdcdc", foto: "u:1759588071781-2c3ba9128497" },
]
const CAPACIDADES = [
  { nombre: "256 GB", precio: 12499 },
  { nombre: "512 GB", precio: 14799 },
  { nombre: "1 TB", precio: 17099 },
]

/** Lo que hace cada página, para probarlo aquí mismo. */
export function Detalle() {
  const [ref, api] = useEmblaCarousel({ align: "center", containScroll: false, duration: 30 })
  const [i, setI] = useState(0)
  const [color, setColor] = useState(0)
  const [cap, setCap] = useState(0)
  const [bolsa, setBolsa] = useState(0)

  useEffect(() => {
    if (!api) return
    const sel = () => setI(api.selectedScrollSnap())
    sel()
    api.on("select", sel).on("reInit", sel)
    return () => void api.off("select", sel).off("reInit", sel)
  }, [api])

  const laminas: { id: string; titulo: string; texto: string; clase: string; oscura?: boolean; vista: ReactNode }[] = [
    {
      id: "producto",
      titulo: "Eligen color y tamaño. El precio cambia solo.",
      texto: "Cada producto tiene su galería, sus variantes y sus existencias. Pruébalo.",
      clase: "bg-placa",
      vista: <Producto {...{ color, setColor, cap, setCap, bolsa, setBolsa }} />,
    },
    {
      id: "pedido",
      titulo: "El pedido te llega armado por WhatsApp.",
      texto: "Con productos, total, dirección y forma de pago. Tú confirmas y cobras, sin pagar comisión por venta.",
      clase: "bg-[#0b3b2c] text-white [--muted-foreground:rgba(255,255,255,0.78)]",
      vista: <Mensaje color={COLORES[color].nombre} cap={CAPACIDADES[cap]} n={Math.max(1, bolsa)} />,
    },
    {
      id: "buscador",
      titulo: "Escriben dos letras y ya lo encontraron.",
      texto: "El buscador entiende aunque falte una tilde, y busca también en la ficha técnica.",
      clase: "bg-placa",
      vista: <Buscador />,
    },
    {
      id: "arma",
      titulo: "Arma tu PC, y si algo no encaja, avisa.",
      texto: "La plantilla Silicio revisa que las piezas sean compatibles antes de que tu cliente las compre.",
      clase: "bg-black text-[#f5f5f7]",
      oscura: true,
      vista: <Compatible />,
    },
    {
      id: "qr",
      titulo: "Un código en la mesa, el menú en la mano.",
      texto: "Descargas tu código QR listo para imprimir. Aunque cambies el menú, el código sigue siendo el mismo.",
      clase: "bg-[#eaf1f6]",
      vista: <Mesa />,
    },
  ]

  return (
    <section id="detalle" className="overflow-hidden py-16 md:py-24" aria-roledescription="carrusel" aria-label="Míralas por dentro">
      <div className="contenido">
        <h2 className="t-titulo">
          Míralas por dentro. <span className="text-suave">Todo esto funciona aquí mismo.</span>
        </h2>
      </div>
      <div ref={ref} className="mt-8 md:mt-10">
        <div className="flex touch-pan-y">
          {laminas.map((l, k) => (
            <div key={l.id} role="group" aria-roledescription="lámina" aria-label={`${k + 1} de ${laminas.length}`} onClick={() => k !== i && api?.scrollTo(k)} className="min-w-0 flex-[0_0_calc(100%-28px)] px-1.5 md:flex-[0_0_min(calc(100%-44px),1196px)] md:px-2.5">
              <div
                inert={k !== i}
                className={cn(
                  "grid h-full content-between gap-8 overflow-hidden rounded-[28px] p-7 transition-opacity duration-500 md:min-h-[600px] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:content-center md:items-center md:gap-10 md:p-14",
                  l.clase,
                  l.oscura && "dark",
                  k !== i && "opacity-45"
                )}
              >
                <div className="max-w-md self-start md:self-center">
                  <h3 className="t-titulo text-balance">{l.titulo}</h3>
                  <p className="mt-4 text-[17px] leading-snug text-pretty text-suave md:text-[19px]">{l.texto}</p>
                </div>
                <div className="flex min-w-0 justify-center self-end md:self-center">{l.vista}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="contenido mt-6 flex items-center justify-center gap-4 md:mt-8">
        <Flecha lado="izq" onClick={() => api?.scrollPrev()} disabled={i === 0} />
        <div className="flex h-11 items-center rounded-full bg-texto/8 px-3">
          {laminas.map((l, k) => (
            <button key={l.id} type="button" onClick={() => api?.scrollTo(k)} aria-label={l.titulo} aria-current={k === i} className="grid h-11 place-items-center px-1.5">
              <span className={cn("block h-2 rounded-full bg-texto transition-[width,opacity] duration-500", k === i ? "w-8" : "w-2 opacity-30")} />
            </button>
          ))}
        </div>
        <Flecha lado="der" onClick={() => api?.scrollNext()} disabled={i === laminas.length - 1} />
      </div>
    </section>
  )
}

function Foto({ id, w, className, alt = "" }: { id: string; w: number; className?: string; alt?: string }) {
  return <img src={verFoto(id, w, w)} srcSet={`${verFoto(id, w, w)} 1x, ${verFoto(id, w * 2, w * 2)} 2x`} alt={alt} width={w} height={w} loading="lazy" decoding="async" draggable={false} className={className} />
}

type PropsProducto = { color: number; setColor: (n: number) => void; cap: number; setCap: (n: number) => void; bolsa: number; setBolsa: (n: number) => void }

function Producto({ color, setColor, cap, setCap, bolsa, setBolsa }: PropsProducto) {
  return (
    <div className="w-full max-w-[400px] overflow-hidden rounded-[24px] bg-white text-[#1d1d1f] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.28)]">
      <div className="flex h-12 items-center justify-between px-5 text-[15px] font-semibold">
        Titanio
        <span className="relative" role="img" aria-label={`Bolsa, ${bolsa} productos`}>
          <ShoppingBag className="size-5" strokeWidth={1.7} />
          {bolsa > 0 && (
            <span key={bolsa} className="absolute -right-1.5 -bottom-1 grid size-[17px] place-items-center rounded-full bg-[#1d1d1f] text-[10px] text-white motion-safe:animate-[salto_0.35s_ease-out]">
              {bolsa}
            </span>
          )}
        </span>
      </div>
      <Foto id={COLORES[color].foto} w={400} alt={`iPhone 17 Pro, ${COLORES[color].nombre.toLowerCase()}`} className="aspect-[4/3] w-full object-cover sm:aspect-square md:aspect-[5/4]" />
      <div className="p-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[19px] font-semibold tracking-[-0.02em]">iPhone 17 Pro</p>
          <p className="text-[17px] font-medium tabular-nums" aria-live="polite">
            {quetzales(CAPACIDADES[cap].precio)}
          </p>
        </div>
        <div className="mt-3.5 flex items-center gap-2" role="group" aria-label="Color">
          {COLORES.map((c, k) => (
            <button key={c.nombre} type="button" onClick={() => setColor(k)} aria-label={c.nombre} aria-pressed={k === color} className={cn("grid size-9 place-items-center rounded-full ring-2 transition", k === color ? "ring-[#1d1d1f]" : "ring-transparent")}>
              <span className="size-6 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.15)]" style={{ background: c.hex }} />
            </button>
          ))}
          <span className="ml-1 text-[14px] text-[#6e6e73]">{COLORES[color].nombre}</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Capacidad">
          {CAPACIDADES.map((c, k) => (
            <button key={c.nombre} type="button" onClick={() => setCap(k)} aria-pressed={k === cap} className={cn("h-11 rounded-xl border text-[15px] font-medium transition", k === cap ? "border-[#1d1d1f] shadow-[inset_0_0_0_1px_#1d1d1f]" : "border-[#d2d2d7] hover:border-[#8e8e93]")}>
              {c.nombre}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setBolsa(bolsa >= 9 ? 1 : bolsa + 1)} className="mt-4 h-12 w-full rounded-full bg-[#0071e3] text-[16px] font-medium text-white transition hover:bg-[#0077ed] active:scale-[0.98]">
          {bolsa ? "Agregar otro a la bolsa" : "Agregar a la bolsa"}
        </button>
      </div>
    </div>
  )
}

function Mensaje({ color, cap, n }: { color: string; cap: { nombre: string; precio: number }; n: number }) {
  const total = quetzales(cap.precio * n)
  return (
    <div className="w-full max-w-[420px] overflow-hidden rounded-[24px] bg-[#efe9e0] text-[#111b21] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)]">
      <div className="flex items-center gap-3 bg-white px-4 py-3">
        <span className="grid size-10 place-items-center rounded-full bg-[#dfe5e7] text-[15px] font-semibold text-[#54656f]">AL</span>
        <p className="leading-tight">
          <span className="block text-[16px] font-semibold">Ana López</span>
          <span className="text-[13px] text-[#667781]">en línea</span>
        </p>
      </div>
      <div className="p-4 pb-6">
        <div className="relative w-[94%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-[15px] leading-[1.42] shadow-sm">
          <p>Hola, quiero hacer este pedido en Titanio:</p>
          <p className="mt-2.5 font-medium">
            {n} x iPhone 17 Pro ({color}, {cap.nombre}): {total}
          </p>
          <p className="mt-2.5">
            Envío: gratis
            <br />
            <b className="font-semibold">Total: {total}</b>
          </p>
          <p className="mt-2.5">
            Nombre: Ana López
            <br />
            Entrega: envío a 6a avenida 4-20, zona 1
            <br />
            Pago: transferencia
          </p>
          <span className="block text-right text-[11px] text-[#667781]">10:42</span>
        </div>
        <div className="mt-2 ml-auto w-fit max-w-[80%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3.5 py-2.5 text-[15px] leading-[1.42] shadow-sm">
          ¡Listo, Ana! Sale hoy por la tarde.
          <span className="block text-right text-[11px] text-[#667781]">10:44</span>
        </div>
      </div>
    </div>
  )
}

function Buscador() {
  const [sitio, setSitio] = useState<Sitio | null>(null)
  const [q, setQ] = useState("fun")
  const caja = useRef<HTMLDivElement>(null)
  // El catálogo de Titanio se carga cuando esta parte está por verse.
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        cargarPlantilla("titanio").then((d) => setSitio(d.sitio), () => undefined)
      },
      { rootMargin: "600px" }
    )
    io.observe(caja.current!)
    return () => io.disconnect()
  }, [])
  const r = sitio ? buscar(todos(sitio), sitio, q) : []
  return (
    <div ref={caja} className="w-full max-w-[440px] rounded-[24px] bg-white p-4 text-[#1d1d1f] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.28)] sm:p-5">
      <label className="flex h-12 items-center gap-3 rounded-full bg-[#f0f0f3] px-4 focus-within:ring-2 focus-within:ring-[#1d1d1f]">
        <Search className="size-5 shrink-0 text-[#6e6e73]" />
        <span className="sr-only">Buscar en la tienda de ejemplo</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Prueba con cargador o titanio" autoComplete="off" spellCheck={false} className="min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-[#6e6e73]" />
      </label>
      <ul className="mt-3 h-[320px] overflow-hidden" aria-live="polite">
        {r.slice(0, 4).map((p) => (
          <li key={p.id} className="flex items-center gap-3.5 rounded-2xl p-2">
            <Foto id={p.foto ?? ""} w={64} className="size-16 shrink-0 rounded-xl bg-[#f5f5f7] object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[16px] font-medium">{p.nombre}</span>
              <span className="block text-[14px] text-[#6e6e73]">
                {p.grupos?.length ? "Desde " : ""}
                {dinero(p.precio)}
              </span>
            </span>
          </li>
        ))}
        {sitio && q.trim() && !r.length && <li className="px-3 py-10 text-center text-[15px] text-[#6e6e73]">No hay nada con “{q}” en esta tienda de ejemplo.</li>}
        {sitio && !q.trim() && <li className="px-3 py-10 text-center text-[15px] text-[#6e6e73]">Escribe el nombre de un producto.</li>}
      </ul>
    </div>
  )
}

const CPU = [
  { nombre: "Ryzen 7 9800X3D", socket: "AM5", precio: 4690, foto: "u:1591799264318-7e6ef8ddb7ea" },
  { nombre: "Core Ultra 7 265K", socket: "LGA1851", precio: 3290, foto: "u:1555617981-dac3880eac6e" },
]
const PLACA = [
  { nombre: "Placa X870 para Ryzen", socket: "AM5", precio: 2690, foto: "u:1782330389949-9ad00cf1b6f1" },
  { nombre: "Placa Z890 para Intel", socket: "LGA1851", precio: 2890, foto: "u:1782330136476-1e0bd3c91399" },
]

function Compatible() {
  const [cpu, setCpu] = useState(0)
  const [placa, setPlaca] = useState(1)
  const bien = CPU[cpu].socket === PLACA[placa].socket
  const Fila = ({ titulo, lista, elegido, elegir }: { titulo: string; lista: typeof CPU; elegido: number; elegir: (n: number) => void }) => (
    <div role="group" aria-label={titulo}>
      <p className="mb-2 text-[14px] text-suave">{titulo}</p>
      <div className="grid grid-cols-2 gap-2.5">
        {lista.map((x, k) => (
          <button key={x.nombre} type="button" onClick={() => elegir(k)} aria-pressed={k === elegido} className={cn("rounded-2xl bg-[#1c1c1f] p-2 text-left ring-2 transition", k === elegido ? "ring-white" : "ring-transparent hover:bg-[#262629]")}>
            <Foto id={x.foto} w={220} className="aspect-[3/2] w-full rounded-xl object-cover" />
            <span className="block px-1.5 pt-2.5 pb-1 text-[14px] leading-tight font-medium">
              {x.nombre}
              <span className="mt-1 block font-normal text-suave">{quetzales(x.precio)}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
  return (
    <div className="grid w-full max-w-[440px] gap-5">
      {Fila({ titulo: "Procesador", lista: CPU, elegido: cpu, elegir: setCpu })}
      {Fila({ titulo: "Placa madre", lista: PLACA, elegido: placa, elegir: setPlaca })}
      <p role="status" className={cn("flex min-h-14 items-center gap-3 rounded-2xl px-4 py-3 text-[15px] leading-snug", bien ? "bg-[#0f2f24] text-[#8fe8c5]" : "bg-[#3a2606] text-[#ffc872]")}>
        {bien ? <CircleCheck className="size-5 shrink-0" /> : <TriangleAlert className="size-5 shrink-0" />}
        {bien ? `Encajan: las dos piezas son ${CPU[cpu].socket}. Van ${quetzales(CPU[cpu].precio + PLACA[placa].precio)}.` : `El procesador usa ${CPU[cpu].socket} y la placa ${PLACA[placa].socket}: no encajan.`}
      </p>
    </div>
  )
}

function Mesa() {
  const url = `${RAIZ}demos/bruma.html`
  return (
    <div className="flex w-full max-w-[480px] items-end justify-center gap-4 sm:gap-8">
      <div className="mb-6 w-[46%] max-w-[210px] rounded-[20px] bg-white p-4 text-center text-[#1d1d1f] shadow-[0_24px_50px_-18px_rgba(20,50,80,0.45)] sm:p-5">
        <p className="text-[17px] leading-tight font-semibold tracking-[-0.02em]">Mira el menú</p>
        <QR value={url} className="mx-auto mt-3 w-full" label="Código QR del menú de ejemplo de Bruma" />
        <p className="mt-3 text-[13px] leading-snug text-[#6e6e73] max-md:hidden">Apunta con la cámara de tu celular.</p>
        <Button size="sm" asChild className="mt-3 w-full px-0! md:hidden">
          <a href={url}>Abrirlo</a>
        </Button>
      </div>
      <Telefono techo={techo("bruma-niebla")} className="w-[46%] max-w-[230px] drop-shadow-[0_24px_36px_rgba(20,50,80,0.35)]">
        <img src={vista("bruma-niebla")} alt="Menú de la cafetería de ejemplo Bruma en un celular" width={560} height={1134} loading="lazy" decoding="async" className="block w-full" />
      </Telefono>
    </div>
  )
}
