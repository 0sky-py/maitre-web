import "@fontsource-variable/afacad/index.css"
import "./lino.css"

import { useState } from "react"
import { ArrowLeft, ArrowRight, Check, Heart, Menu, Search, ShoppingBag } from "lucide-react"

import type { Lamina } from "@/armar/tipos"
import { Repisa } from "@/componentes/repisa"
import { cn } from "@/lib/utils"
import { montar } from "@/tienda/app"
import { useTienda } from "@/tienda/estado"
import { Foto } from "@/tienda/foto"
import { Buscador, Enlace, Marca, MenuMovil, useEnlaces } from "@/tienda/marco"
import { agotado, dinero, fotosDe, hayTalla, tallasDe } from "@/tienda/util"
import { Razones, VerTodo, Visita, medidaMarca, useDestino, useVitrina } from "./comun"
import { FotoLook, prendasDe, type Prenda } from "./looks"
import { ProductoRopa } from "./producto"
import { TarjetaRopa } from "./tarjeta"
import { conTalla, guardarTalla } from "./tallas"

function Barra() {
  const { sitio, unidades, setBolsa, favoritos, conBolsa } = useTienda()
  const [menu, setMenu] = useState(false)
  const [busca, setBusca] = useState(false)
  const { enlaces, activa } = useEnlaces()
  const icono = "relative grid size-11 place-items-center rounded-boton transition hover:bg-texto/6"
  return (
    <header className="sticky top-0 z-30 barra-fija [--barra:var(--fondo)]" style={{ viewTransitionName: "barra" }}>
      <div className="contenido grid h-15 grid-cols-[1fr_auto_1fr] items-center md:h-17">
        <div className="flex items-center">
          <button type="button" onClick={() => setMenu(true)} aria-label="Abrir el menú" className={cn(icono, "-ml-3")}>
            <Menu className="size-[22px]" strokeWidth={1.6} />
          </button>
          <nav aria-label="Categorías" className="ml-1 hidden items-center lg:flex">
            {enlaces.slice(0, 4).map((e, i) => (
              <Enlace key={e.t} a={e.r} aria-current={activa(e.r) ? "page" : undefined} className={cn("h-10 px-2.5 text-[16px] whitespace-nowrap decoration-1 underline-offset-[7px] hover:underline", activa(e.r) && "underline", i > 2 && "max-xl:hidden")}>
                {e.t}
              </Enlace>
            ))}
          </nav>
        </div>
        <Marca className="justify-self-center" style={medidaMarca(sitio.nombre, 0.5, 31)} />
        <div className="-mr-3 flex items-center justify-self-end">
          <button type="button" onClick={() => setBusca(true)} aria-label="Buscar" className={icono}>
            <Search className="size-5" strokeWidth={1.6} />
          </button>
          <Enlace a={{ v: "favoritos" }} aria-label={`Favoritos (${favoritos.length})`} className={cn(icono, "max-md:hidden")}>
            <Heart className="size-5" strokeWidth={1.6} />
            {favoritos.length > 0 && <span className="absolute top-2 right-2 size-2 rounded-full bg-boton" />}
          </Enlace>
          {conBolsa && (
            <button type="button" onClick={() => setBolsa(true)} aria-label={`Bolsa, ${unidades} ${unidades === 1 ? "prenda" : "prendas"}`} className={icono}>
              <ShoppingBag className="size-5" strokeWidth={1.6} />
              {unidades > 0 && (
                <span key={unidades} className="absolute top-1 right-0.5 grid h-[18px] min-w-[18px] animate-[salto_0.35s_ease] place-items-center rounded-full bg-boton px-1 text-[12px] leading-none font-semibold text-sobre tabular-nums">
                  {unidades}
                </span>
              )}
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
  const { cats, destacados, ofertas } = useVitrina()
  const extras = cats.filter((c) => c.extras)
  return (
    <>
      <Portada />
      {cats.length > 1 && (
        <nav aria-label="Explorar por categoría" className="repisa mt-14 flex snap-x gap-3 overflow-x-auto md:mt-20 md:gap-4">
          {cats.map((c) => (
            <Enlace key={c.id} a={{ v: "categoria", id: c.id }} className="group w-[38vw] text-left md:w-[clamp(150px,15.2vw,212px)]">
              <span className="block overflow-hidden rounded-foto bg-placa">
                <Foto id={c.foto || c.items.find((p) => p.foto)?.foto} alt="" ratio={0.75} widths={[240, 420, 640]} sizes="(min-width: 768px) 210px, 38vw" className="aspect-3/4 w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
              </span>
              <span className="mt-2.5 block text-[18px]">{c.nombre}</span>
            </Enlace>
          ))}
        </nav>
      )}

      {destacados.length > 0 && (
        <section className="contenido mt-16 md:mt-24">
          <div className="flex items-end justify-between gap-6">
            <h2 className="t-titulo">Recién llegado</h2>
            <VerTodo a={{ v: "todo" }}>Ver todo</VerTodo>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-9 md:mt-8 md:grid-cols-4 md:gap-x-4 md:gap-y-12">
            {destacados.slice(0, 8).map((p) => (
              <TarjetaRopa key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}

      {sitio.laminas?.filter((l) => l.foto).map((l, i) => <Banda key={l.id} l={l} volteada={i % 2 === 1} />)}

      {ofertas.length > 1 && (
        <Repisa titulo="Ofertas" accion={<VerTodo a={{ v: "ofertas" }}>Ver todas</VerTodo>} className="mt-8 md:mt-14">
          {ofertas.map((p) => (
            <TarjetaRopa key={p.id} p={p} className="w-[min(58vw,280px)]" />
          ))}
        </Repisa>
      )}
      {extras.map((c) => (
        <Repisa key={c.id} titulo={c.nombre} accion={<VerTodo a={{ v: "categoria", id: c.id }}>Ver todo</VerTodo>}>
          {c.items.map((p) => (
            <TarjetaRopa key={p.id} p={{ ...p, cat: c.id }} className="w-[min(58vw,280px)]" />
          ))}
        </Repisa>
      ))}

      <div className="contenido mt-10 md:mt-14">
        <div className="costura" />
      </div>
      <Razones className="mt-12 md:mt-16" />
      <Visita className="mt-20 mb-20 md:mt-28 md:mb-28" />
    </>
  )
}

/** La portada se compra tocando la prenda: cada punto es un producto. Sin looks, se ven los destacados. */
function Portada() {
  const { sitio, productos } = useTienda()
  const { destacados } = useVitrina()
  const looks = (sitio.looks ?? []).filter((l) => prendasDe(l, productos).length)
  const [k, setK] = useState(0)
  const [activo, setActivo] = useState(0)
  const look = looks[Math.min(k, looks.length - 1)]

  if (!look) {
    const fotos = destacados.filter((p) => p.foto).slice(0, 3)
    return (
      <section className="contenido grid gap-8 pt-6 md:grid-cols-2 md:items-center md:gap-14 md:pt-10">
        <div className="md:order-first">
          <h1 className="t-portada text-balance">{sitio.eslogan || sitio.nombre}</h1>
          <Enlace a={{ v: "todo" }} className="mt-7 h-12 rounded-boton bg-boton px-7 text-[17px] font-medium text-sobre">
            Ver todo
          </Enlace>
        </div>
        <div className="grid grid-cols-3 grid-rows-2 gap-2 max-md:order-first">
          {fotos.map((p, i) => (
            <Enlace key={p.id} a={{ v: "producto", id: p.id }} aria-label={p.nombre} className={cn("overflow-hidden rounded-foto bg-placa", i === 0 && "col-span-2 row-span-2")}>
              <Foto id={p.foto} alt="" ratio={0.75} widths={[300, 600, 900]} sizes="(min-width: 768px) 420px, 66vw" prioridad={i === 0} className="aspect-3/4 size-full" />
            </Enlace>
          ))}
        </div>
      </section>
    )
  }

  const prendas = prendasDe(look, productos)
  const cambiar = (d: number) => {
    setK((k + d + looks.length) % looks.length)
    setActivo(0)
  }
  const flecha = "grid size-11 place-items-center rounded-full bg-fondo text-texto shadow-[0_1px_8px_rgba(0,0,0,0.16)] transition hover:bg-boton hover:text-sobre"
  return (
    <section aria-label="Compra el look" className="lg:contenido lg:grid lg:grid-cols-[minmax(0,1.32fr)_minmax(340px,1fr)] lg:gap-14">
      <div className="relative">
        <FotoLook key={look.id} look={look} prioridad={k === 0} foco={0.32} puntos={prendas} activo={activo} onPunto={setActivo} className="h-[min(118vw,66svh)] w-full animate-[asoma_0.5s_ease-out] max-lg:rounded-none lg:h-[min(calc(100svh-150px),800px)]" />
        {looks.length > 1 && (
          <div className="absolute right-4 bottom-4 flex items-center gap-2">
            <button type="button" onClick={() => cambiar(-1)} aria-label="Look anterior" className={flecha}>
              <ArrowLeft className="size-5" strokeWidth={1.6} />
            </button>
            <button type="button" onClick={() => cambiar(1)} aria-label="Look siguiente" className={flecha}>
              <ArrowRight className="size-5" strokeWidth={1.6} />
            </button>
          </div>
        )}
      </div>
      <div className="px-5 pt-7 md:px-8 lg:self-center lg:p-0">
        <h1 className="t-portada max-w-[13ch] text-balance" aria-live="polite">
          {look.titulo || sitio.eslogan || sitio.nombre}
        </h1>
        <p className="mt-3 text-suave">Toca una prenda en la foto, o elígela aquí.</p>
        <ul className="mt-5">
          {prendas.map((x, i) => (
            <li key={look.id + x.p.id + i}>
              {i > 0 && <div className="costura" />}
              <Fila x={x} abierta={activo === i} abrir={() => setActivo(i)} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Una prenda del look: al abrirla se ven sus tallas y se agrega desde ahí. */
function Fila({ x: { q, p }, abierta, abrir }: { x: Prenda; abierta: boolean; abrir: () => void }) {
  const { agregar, conBolsa, ir } = useTienda()
  const [listo, setListo] = useState(false)
  const tallas = tallasDe(p)
  const color = q.color && p.colores?.some((c) => c.nombre === q.color) ? q.color : p.colores?.[0]?.nombre
  const meter = (t?: string) => {
    if (t) guardarTalla(t)
    agregar(p, { color, ...(t ? { opciones: conTalla(p, t) } : {}) })
    setListo(true)
    setTimeout(() => setListo(false), 1800)
  }
  return (
    <div data-producto className="flex gap-4 py-4">
      <button type="button" onClick={(e) => ir({ v: "producto", id: p.id }, e.currentTarget)} aria-label={`Ver ${p.nombre}`} data-foto className="w-[72px] shrink-0 self-start overflow-hidden rounded-foto bg-placa">
        <Foto id={fotosDe(p, color)[0]} alt="" ratio={0.75} widths={[144, 220]} sizes="72px" className="aspect-3/4 w-full" />
      </button>
      <div className="min-w-0 flex-1 self-center">
        <button type="button" onClick={abrir} aria-expanded={abierta} className="flex w-full items-baseline justify-between gap-4 text-left">
          <span className={cn("text-[19px] leading-tight", abierta && "font-medium")}>{p.nombre}</span>
          <span className="shrink-0 tabular-nums">{dinero(p.precio)}</span>
        </button>
        {color && <p className="text-[15px] text-suave">{color}</p>}
        {abierta &&
          (agotado(p) ? (
            <p className="mt-2 text-[15px] text-suave">Agotado por ahora.</p>
          ) : !conBolsa ? (
            <Enlace a={{ v: "producto", id: p.id }} className="mt-2 min-h-11 text-[16px] underline underline-offset-[6px]">
              Ver la prenda
            </Enlace>
          ) : tallas ? (
            <div className="mt-3 flex flex-wrap items-center gap-1.5" role="group" aria-label={`Agregar ${p.nombre}`}>
              {tallas.opciones.map((o) => (
                <button key={o.nombre} type="button" disabled={!hayTalla(o)} data-agotada={!hayTalla(o)} aria-label={hayTalla(o) ? `Agregar en talla ${o.nombre}` : `Talla ${o.nombre}, agotada`} onClick={() => meter(o.nombre)} className="talla h-10 min-w-11 px-2.5 text-[15px]">
                  {o.nombre}
                </button>
              ))}
              {listo && (
                <span className="ml-1.5 inline-flex items-center gap-1 text-[15px]" role="status">
                  <Check className="size-4" /> Agregada
                </span>
              )}
            </div>
          ) : (
            <button type="button" onClick={() => meter()} className="mt-3 h-10 rounded-boton bg-boton px-5 text-[16px] font-medium text-sobre">
              Agregar
            </button>
          ))}
      </div>
    </div>
  )
}

/** Una foto grande con su texto a un lado: viene de las láminas de la tienda. */
function Banda({ l, volteada }: { l: Lamina; volteada: boolean }) {
  const destino = useDestino()(l)
  return (
    <section className="contenido mt-16 grid items-center gap-7 md:mt-24 md:grid-cols-2 md:gap-16">
      <div className={cn("overflow-hidden rounded-foto bg-placa", volteada && "md:order-last")}>
        <Foto id={l.foto} alt="" ratio={0} widths={[600, 900, 1300]} sizes="(min-width: 768px) 580px, 92vw" className="aspect-4/5 w-full md:aspect-square lg:aspect-5/6" style={{ objectPosition: `${l.foco ?? 50}% 50%` }} />
      </div>
      <div className="max-w-[30rem]">
        <h2 className="t-portada text-[clamp(2.2rem,1.7rem+2vw,3.6rem)] text-balance">{l.titulo}</h2>
        {l.texto && <p className="mt-4 text-[20px] leading-snug text-pretty text-suave">{l.texto}</p>}
        {destino && (
          <Enlace a={destino.ruta} className="mt-6 h-12 rounded-boton bg-boton px-7 text-[17px] font-medium text-sobre transition hover:opacity-90">
            {destino.texto}
          </Enlace>
        )}
      </div>
    </section>
  )
}

montar({ ratio: 0.75, Barra, Inicio, Producto: ProductoRopa, Tarjeta: TarjetaRopa })
