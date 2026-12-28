import "@fontsource-variable/jost/wght.css"
import "@fontsource/italiana/400.css"
import "./seda.css"

import { useEffect, useMemo, useRef, useState } from "react"
import { Search } from "lucide-react"

import type { Lamina } from "@/armar/tipos"
import { Flecha } from "@/componentes/repisa"
import { cn } from "@/lib/utils"
import { montar } from "@/tienda/app"
import { useTienda } from "@/tienda/estado"
import { Foto } from "@/tienda/foto"
import { Buscador, Enlace, Marca, MenuMovil, useEnlaces } from "@/tienda/marco"
import { agotado, dinero } from "@/tienda/util"
import { Cita } from "./cita"
import { Razones, VerTodo, Visita, medidaMarca, medidaTitular, tintaSobre, useBajo, useDestino, useFondoDe, useVitrina } from "./comun"
import { porOcasion } from "./ocasion"
import { ProductoRopa } from "./producto"
import { TarjetaRopa } from "./tarjeta"

/** Sobre la portada no tiene fondo ni nombre: el nombre es la portada. */
function Barra() {
  const { sitio, ruta, unidades, setBolsa, conBolsa } = useTienda()
  const bajo = useBajo(120)
  const [menu, setMenu] = useState(false)
  const [busca, setBusca] = useState(false)
  const { enlaces, activa } = useEnlaces()
  const limpia = ruta.v === "inicio" && !bajo
  const letra = "inline-flex min-h-11 items-center whitespace-nowrap decoration-1 underline-offset-[7px] hover:underline"
  return (
    <header className={cn("sticky top-0 z-30 transition-colors duration-300", limpia ? "limpia bg-transparent" : "bg-fondo")} style={{ viewTransitionName: "barra" }}>
      <div className="contenido grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3 md:h-18 lg:gap-8">
        <div className="flex items-center gap-7">
          <button type="button" onClick={() => setMenu(true)} className={letra}>
            Menú
          </button>
          <nav aria-label="Categorías" className="hidden items-center gap-7 lg:flex">
            {enlaces.slice(0, 3).map((e, i) => (
              <Enlace key={e.t} a={e.r} aria-current={activa(e.r) ? "page" : undefined} className={cn(letra, activa(e.r) && "underline", i > 1 && "max-xl:hidden")}>
                {e.t}
              </Enlace>
            ))}
          </nav>
        </div>
        <Marca className={cn("max-w-full justify-self-center leading-none md:text-[36px]!", limpia && "invisible")} style={medidaMarca(sitio.nombre, 0.47, 32)} />
        <div className="flex items-center gap-4 justify-self-end md:gap-7">
          <button type="button" onClick={() => setBusca(true)} aria-label="Buscar" className={cn(letra, "max-md:size-11 max-md:justify-center")}>
            <Search className="size-[21px] md:hidden" strokeWidth={1.5} />
            <span className="max-md:hidden">Buscar</span>
          </button>
          <Enlace a={{ v: "favoritos" }} className={cn(letra, "max-md:hidden")}>
            Favoritos
          </Enlace>
          {conBolsa && (
            <button type="button" onClick={() => setBolsa(true)} aria-label={`Bolsa, ${unidades} ${unidades === 1 ? "prenda" : "prendas"}`} className={letra}>
              Bolsa{unidades > 0 && <span key={unidades} className="ml-1.5 inline-block animate-[salto_0.35s_ease]">({unidades})</span>}
            </button>
          )}
        </div>
      </div>
      <MenuMovil abierto={menu} cambiar={setMenu} enlaces={enlaces} />
      <Buscador abierto={busca} cambiar={setBusca} />
    </header>
  )
}

function Inicio() {
  const { sitio } = useTienda()
  const { cats, ofertas } = useVitrina()
  const laminas = (sitio.laminas ?? []).filter((l) => l.foto)
  const extras = cats.filter((c) => c.extras)
  const nombres = extras.map((c, i) => (i ? c.nombre.toLowerCase() : c.nombre))
  return (
    <>
      <Portada l={laminas[0]} />
      <Salones />
      {laminas.length > 2 && <Pasarela laminas={laminas.slice(1)} />}
      <Ocasiones />
      {extras.length > 0 && (
        <Fila titulo={nombres.length > 1 ? `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}` : nombres[0]} className="sueltos mt-24 md:mt-36">
          {extras.flatMap((c) => c.items.map((p) => <TarjetaRopa key={p.id} p={{ ...p, cat: c.id }} className="w-[min(56vw,300px)]" />))}
        </Fila>
      )}
      {ofertas.length > 3 && (
        <Fila titulo="Ofertas" className="mt-24 md:mt-36">
          {ofertas.map((p) => (
            <TarjetaRopa key={p.id} p={p} className="mr-4 w-[min(56vw,300px)]" />
          ))}
        </Fila>
      )}
      {sitio.citas && (
        <section id="cita" aria-label="Agenda tu prueba" className="mt-24 bg-placa py-16 md:mt-36 md:py-24">
          <div className="contenido grid gap-8 md:grid-cols-2 md:gap-16">
            <div>
              <h2 className="t-titulo">Agenda tu prueba</h2>
              <p className="mt-4 max-w-[34ch] text-[20px] leading-snug text-pretty">Elige el día y la hora, y te confirmamos por WhatsApp.</p>
            </div>
            <Cita />
          </div>
        </section>
      )}
      <Razones className="mt-20 md:mt-28" />
      <Visita className="my-24 md:my-32" />
    </>
  )
}

/**
 * El nombre de la tienda, tan grande como quepa. Si la foto tiene fondo blanco, el nombre va detrás y la tela se transparenta.
 * Si no, la portada entera toma el color de la foto y el nombre va delante, en blanco.
 */
function Portada({ l }: { l?: Lamina }) {
  const { sitio } = useTienda()
  const { destacados } = useVitrina()
  const destino = useDestino()
  const foto = l?.foto || destacados.find((p) => p.foto)?.foto
  const d = destino(l) ?? { ruta: { v: "todo" } as const, texto: "Ver todo" }
  const color = useFondoDe(foto)
  useEffect(() => {
    // La barra va encima de la foto: sus letras cambian con ella.
    document.documentElement.dataset.portada = color && tintaSobre(color) === "#ffffff" ? "oscura" : "clara"
  }, [color])
  return (
    <section aria-label="Portada" className="@container relative isolate -mt-16 overflow-hidden bg-fondo md:-mt-18 md:h-[max(620px,min(100svh-52px,1100px))]" style={color ? { background: color } : undefined}>
      <div className={cn("relative md:static", !color && "-mx-[7cqw] md:mx-0", !foto && "min-h-[96cqw]")}>
        <h1
          className={cn("t-seda absolute bottom-[21%] px-3 text-center text-(length:--cel) leading-[0.8] md:inset-x-0 md:bottom-[9%] md:text-[min(var(--pc),86svh)]", color ? "inset-x-0 z-10 text-white max-md:bottom-[7%]" : "inset-x-[7cqw] -z-10 text-(--nombre)")}
          style={medidaTitular(sitio.nombre, 0.53, 49, 14)}
        >
          {sitio.nombre}
        </h1>
        {foto && (
          <Foto id={foto} alt="" ratio={0} widths={[700, 1000, 1500]} sizes="(min-width: 768px) 70vh, 114vw" prioridad className={cn("block w-full max-w-none md:absolute md:bottom-0 md:left-1/2 md:h-[106%] md:w-auto md:-translate-x-1/2", color ? "md:[mask-image:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent)]" : "portada-foto")} style={{ aspectRatio: 2 / 3 }} />
        )}
        {color && <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-black/60 to-transparent" />}
      </div>
      <div className={cn("contenido relative z-10 flex flex-col items-center gap-5 pt-4 pb-4 text-center md:absolute md:inset-x-0 md:bottom-0 md:flex-row md:items-end md:justify-between md:pb-10 md:text-left", color && "max-md:bg-fondo max-md:pt-8 md:text-white")}>
        {sitio.eslogan && <p className="max-w-[22ch] text-[21px] leading-snug text-balance">{sitio.eslogan}</p>}
        <Enlace a={d.ruta} className={cn("accion inline-flex h-13 items-center rounded-boton bg-boton px-7 text-sobre transition hover:opacity-90 md:ml-auto", color && "md:bg-white md:text-[#141414]")}>
          {d.texto}
        </Enlace>
      </div>
    </section>
  )
}

/** Las categorías principales, cada una en un panel alto. */
function Salones() {
  const { cats } = useVitrina()
  const salas = cats.filter((c) => !c.extras).slice(0, 4)
  if (salas.length < 2) return null
  return (
    <nav aria-label="Explorar por categoría" className="contenido mt-16 md:mt-24">
      <ul className={cn("grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-4", salas.length === 3 && "md:grid-cols-3", salas.length === 4 && "md:grid-cols-4")}>
        {salas.map((c, i) => (
          // Con tres, en el celular la primera va a todo lo ancho.
          <li key={c.id} className={cn(salas.length === 3 && i === 0 && "max-md:col-span-2")}>
            <Enlace a={{ v: "categoria", id: c.id }} className="group block w-full text-center">
              <span className={cn("isolate block overflow-hidden bg-placa", salas.length === 3 && i === 0 ? "aspect-square md:aspect-2/3" : "aspect-2/3")}>
                <Foto id={c.foto || c.items.find((p) => p.foto)?.foto} alt="" ratio={2 / 3} widths={[400, 700, 1000]} sizes="(min-width: 768px) 400px, 92vw" className="funde size-full transition-transform duration-1000 ease-out group-hover:scale-[1.025]" style={{ objectPosition: "50% 20%" }} />
              </span>
              <span className="t-seda mt-4 block text-[clamp(1.7rem,1.35rem+1.5vw,2.7rem)] text-balance decoration-1 underline-offset-8 group-hover:underline">{c.nombre}</span>
            </Enlace>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Fotos que se tocan, a dos alturas: se recorren de lado como una pasarela. */
function Pasarela({ laminas }: { laminas: Lamina[] }) {
  const { productos } = useTienda()
  const destino = useDestino()
  return (
    <Fila titulo="La pasarela" className="mt-24 md:mt-36">
      {laminas.map((l, i) => {
        const d = destino(l)
        const p = productos.find((x) => x.id === l.ir)
        const dentro = (
          <>
            <Foto id={l.foto} alt="" ratio={2 / 3} widths={[500, 800, 1200]} sizes="(min-width: 768px) 420px, 74vw" className="aspect-2/3 w-full" style={{ objectPosition: `${l.foco ?? 50}% 50%` }} />
            <span className="mt-4 block px-1 text-center">
              <span className="t-seda block text-[30px]">{l.titulo || p?.nombre}</span>
              {(p || l.texto) && <span className="mt-1 block text-suave">{p ? dinero(p.precio) : l.texto}</span>}
            </span>
          </>
        )
        const caja = cn("block w-[74vw] max-w-[420px] md:w-[30vw]", i % 2 === 1 && "pt-10 md:pt-20")
        return d ? (
          <Enlace key={l.id} a={d.ruta} className={caja}>
            {dentro}
          </Enlace>
        ) : (
          <div key={l.id} className={caja}>
            {dentro}
          </div>
        )
      })}
    </Fila>
  )
}

/** Una fila que se recorre de lado, con su título al centro y flechas en computadora. */
function Fila({ titulo, className, children }: { titulo: string; className?: string; children: React.ReactNode }) {
  const pista = useRef<HTMLDivElement>(null)
  const mover = (x: number) => pista.current?.scrollBy({ left: x * innerWidth * 0.6, behavior: "smooth" })
  return (
    <section aria-label={titulo} className={className}>
      <div className="contenido grid grid-cols-[1fr_auto_1fr] items-center">
        <h2 className="t-titulo col-start-2 text-center text-balance">{titulo}</h2>
        <div className="hidden gap-2 justify-self-end md:flex">
          <Flecha lado="izq" onClick={() => mover(-1)} />
          <Flecha lado="der" onClick={() => mover(1)} />
        </div>
      </div>
      <div ref={pista} className="repisa mt-8 flex snap-x overflow-x-auto pb-3 md:mt-12">
        {children}
      </div>
    </section>
  )
}

/** Primero la ocasión, después el vestido. Las ocasiones salen de la ficha de cada prenda. */
function Ocasiones() {
  const { productos } = useTienda()
  const { destacados } = useVitrina()
  const lista = useMemo(() => porOcasion(productos.filter((p) => !agotado(p))).filter((o) => o.prendas.length > 1).slice(0, 7), [productos])
  const [cual, setCual] = useState<string>()
  const o = lista.find((x) => x.nombre === cual) ?? lista[0]
  // Las destacadas van primero.
  const prendas = lista.length > 1 ? [...o.prendas].sort((a, b) => Number(!!b.destacado) - Number(!!a.destacado)) : destacados
  if (!prendas.length) return null
  return (
    <section aria-label="Compra por ocasión" className="contenido mt-24 md:mt-36">
      <h2 className="t-titulo text-center">{lista.length > 1 ? "¿A dónde vas?" : "Lo más pedido"}</h2>
      {lista.length > 1 && (
        <div role="group" aria-label="Ocasión" className="mx-auto mt-6 flex max-w-4xl flex-wrap justify-center gap-2 md:mt-8">
          {lista.map((x) => (
            <button key={x.nombre} type="button" aria-pressed={x === o} onClick={() => setCual(x.nombre)} className="talla h-12 px-5 text-[18px]">
              {x.nombre}
            </button>
          ))}
        </div>
      )}
      <div className="mt-9 grid grid-cols-2 gap-x-3 gap-y-9 md:mt-12 md:grid-cols-4 md:gap-x-4">
        {prendas.slice(0, lista.length > 1 ? 4 : 8).map((p) => (
          <TarjetaRopa key={p.id} p={p} />
        ))}
      </div>
      <div className="mt-9 text-center">
        {lista.length > 1 && prendas.length > 4 ? <VerTodo a={{ v: "buscar", id: o.nombre }}>Ver las {prendas.length} opciones</VerTodo> : <VerTodo a={{ v: "todo" }}>Ver toda la tienda</VerTodo>}
      </div>
    </section>
  )
}

montar({ ratio: 2 / 3, Barra, Inicio, Producto: ProductoRopa, Tarjeta: TarjetaRopa })
