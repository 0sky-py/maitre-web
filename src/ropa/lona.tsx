import "@fontsource-variable/mona-sans/wdth.css"
import "./lona.css"

import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowRight, Heart, Menu, Search, ShoppingBag } from "lucide-react"

import type { Estreno } from "@/armar/tipos"
import { Repisa } from "@/componentes/repisa"
import { cn } from "@/lib/utils"
import { alVer } from "@/lib/ver"
import { montar } from "@/tienda/app"
import { useTienda } from "@/tienda/estado"
import { Foto } from "@/tienda/foto"
import { Buscador, Enlace, Marca, MenuMovil, useEnlaces } from "@/tienda/marco"
import { agotado, enlaceWa, hayTalla, tallasDe, type Producto } from "@/tienda/util"
import { Razones, VerTodo, Visita, medidaMarca, medidaTitular, tintaSobre, useDestino, useVitrina } from "./comun"
import { ProductoRopa } from "./producto"
import { TarjetaRopa } from "./tarjeta"
import { claseDe, guardarTalla, useMiTalla } from "./tallas"

function Barra() {
  const { sitio, ruta, unidades, setBolsa, favoritos, conBolsa } = useTienda()
  const [menu, setMenu] = useState(false)
  const [busca, setBusca] = useState(false)
  const { enlaces, activa } = useEnlaces()
  const icono = "relative grid size-12 place-items-center transition hover:bg-black/15"
  const aviso = ruta.v === "inicio" ? sitio.aviso?.trim() : ""
  return (
    <>
      {aviso && (
        <div role="region" aria-label="Aviso" className="overflow-hidden bg-texto py-2 text-[14px] font-semibold text-fondo">
          <p className="sr-only">{aviso}</p>
          <div className="cinta" aria-hidden="true">
            {Array.from({ length: 16 }, (_, i) => (
              <span key={i} className="flex items-center gap-8 pr-8 whitespace-nowrap">
                {aviso}
                <span className="rayas h-3.5 w-12" />
              </span>
            ))}
          </div>
        </div>
      )}
      <header className="sticky top-0 z-30 bg-(--marca) text-(--sobre-marca)" style={{ viewTransitionName: "barra" }}>
        <div className="contenido flex h-14 items-center md:h-16">
          <button type="button" onClick={() => setMenu(true)} aria-label="Abrir el menú" className={cn(icono, "-ml-3.5 lg:hidden")}>
            <Menu className="size-6" strokeWidth={2.2} />
          </button>
          <Marca className="max-lg:mx-1.5 md:text-[44px]!" style={medidaMarca(sitio.nombre, 0.42, 38)} />
          <nav aria-label="Categorías" className="ml-10 hidden items-center gap-7 lg:flex">
            {enlaces.slice(0, 6).map((e) => (
              <Enlace key={e.t} a={e.r} aria-current={activa(e.r) ? "page" : undefined} className={cn("h-16 text-[16px] font-semibold whitespace-nowrap decoration-3 underline-offset-8 hover:underline", activa(e.r) && "underline")}>
                {e.t}
              </Enlace>
            ))}
          </nav>
          <div className="-mr-3.5 ml-auto flex items-center">
            <button type="button" onClick={() => setBusca(true)} aria-label="Buscar" className={icono}>
              <Search className="size-[22px]" strokeWidth={2.2} />
            </button>
            <Enlace a={{ v: "favoritos" }} aria-label={`Favoritos (${favoritos.length})`} className={cn(icono, "max-md:hidden")}>
              <Heart className={cn("size-[22px]", favoritos.length > 0 && "fill-current")} strokeWidth={2.2} />
            </Enlace>
            {conBolsa && (
              <button type="button" onClick={() => setBolsa(true)} aria-label={`Bolsa, ${unidades} ${unidades === 1 ? "producto" : "productos"}`} className={icono}>
                <ShoppingBag className="size-[22px]" strokeWidth={2.2} />
                {unidades > 0 && (
                  <span key={unidades} className="absolute top-1.5 right-1 grid h-5 min-w-5 animate-[salto_0.35s_ease] place-items-center bg-texto px-1 text-[12px] leading-none font-bold text-fondo tabular-nums">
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
    </>
  )
}

function Inicio() {
  const { sitio } = useTienda()
  const { ofertas } = useVitrina()
  return (
    <>
      <Portada />
      <TuTalla />
      {sitio.estreno && <Lanzamiento e={sitio.estreno} />}
      <Puestos />
      {ofertas.length > 1 && (
        <Repisa titulo="Ofertas" accion={<VerTodo a={{ v: "ofertas" }}>Ver todas</VerTodo>} className="pt-16 md:pt-24">
          {ofertas.map((p) => (
            <TarjetaRopa key={p.id} p={p} className="w-[min(62vw,290px)]" />
          ))}
        </Repisa>
      )}
      <Razones className="mt-14 md:mt-20" chica />
      <Visita titulo="Ven a la tienda" className="my-20 md:my-28" />
    </>
  )
}

/** Hasta tres fotos lado a lado, como un solo muro, con la frase de la tienda encima. En el celular se deslizan. */
function Portada() {
  const { sitio } = useTienda()
  const { destacados } = useVitrina()
  const destino = useDestino()
  const propias = (sitio.laminas ?? []).filter((l) => l.foto).slice(0, 3)
  const muro = propias.length ? propias : destacados.filter((p) => p.foto).slice(0, 3).map((p) => ({ id: p.id, titulo: p.nombre, foto: p.foto!, ir: p.id }))
  const frase = sitio.eslogan || sitio.nombre
  return (
    <section aria-label="Portada" className={cn("relative overflow-hidden bg-(--marca) text-(--sobre-marca)", !muro.length && "min-h-[44svh]")}>
      <div className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] md:overflow-visible [&::-webkit-scrollbar]:hidden">
        {muro.map((l, i) => {
          const d = destino(l)
          const foto = (
            <Foto id={l.foto} alt="" ratio={0} widths={[640, 900, 1300]} sizes={muro.length > 1 ? "(min-width: 768px) 34vw, 100vw" : "100vw"} prioridad={i === 0} className="h-[min(124vw,72svh)] w-full transition-transform duration-700 ease-out group-hover:scale-[1.025] md:h-[min(46vw,calc(100svh-104px))]" style={{ objectPosition: `${"foco" in l ? (l.foco ?? 50) : 50}% 22%` }} />
          )
          const caja = "group relative w-full flex-none snap-start overflow-hidden text-left md:w-auto md:flex-1"
          return d ? (
            <Enlace key={l.id} a={d.ruta} aria-label={l.titulo || d.texto} className={cn(caja, "block")}>
              {foto}
              {l.titulo && (
                <span className="absolute top-4 left-4 bg-fondo px-2.5 py-1.5 text-[14px] font-bold text-texto md:top-6 md:left-6">
                  {l.titulo}
                </span>
              )}
            </Enlace>
          ) : (
            <div key={l.id} className={caja}>
              {foto}
            </div>
          )
        })}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-[linear-gradient(to_top,var(--marca)_4%,color-mix(in_srgb,var(--marca)_55%,transparent)_38%,transparent)]" />
      <div className="contenido pointer-events-none absolute inset-x-0 bottom-0 pb-6 md:pb-9">
        <div className="@container" style={medidaTitular(frase, 0.4, 24)}>
          <h1 className="t-lona text-(length:--cel) text-balance max-md:max-w-[11ch] md:text-(length:--pc)">{frase}</h1>
        </div>
      </div>
    </section>
  )
}

const LETRAS = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"]
const orden = (a: string, b: string) => LETRAS.indexOf(a.toUpperCase()) - LETRAS.indexOf(b.toUpperCase()) || parseFloat(a) - parseFloat(b) || a.localeCompare(b)
/** "38", "38.5" o "XL"; las de bebé ("0-3 m") y las únicas no entran en la pregunta. */
const comun = (t: string) => /^\d{1,2}([.,]5)?$/.test(t) || LETRAS.includes(t.toUpperCase())
const tiene = (p: Producto, t: string) => !!tallasDe(p)?.opciones.some((o) => o.nombre === t && hayTalla(o))

/** Primero la talla: al elegirla quedan solo los productos que la tienen. Se recuerda para la próxima visita. */
function TuTalla() {
  const { productos, sitio } = useTienda()
  const { destacados } = useVitrina()
  const mia = useMiTalla()
  const hay = useMemo(() => productos.filter((p) => !agotado(p)), [productos])
  // Dos escalas: números (36, 37) y letras (S, M). Cada una dice de qué es, con los nombres de sus categorías.
  const grupos = useMemo(
    () =>
      (["numero", "letra"] as const)
        .map((c) => {
          const suyas = (p: Producto) => tallasDe(p)?.opciones.filter((o) => hayTalla(o) && comun(o.nombre) && claseDe(o.nombre) === c) ?? []
          const de = sitio.menu.filter((x) => x.items.some((i) => suyas(i as Producto).length)).map((x) => x.nombre)
          return { c, t: de.length > 2 ? (c === "numero" ? "Por número" : "Por letra") : de.map((x, i) => (i ? x.toLowerCase() : x)).join(" y "), tallas: [...new Set(hay.flatMap(suyas).map((o) => o.nombre))].sort(orden) }
        })
        .filter((g) => g.tallas.length > 1),
    [hay, sitio.menu]
  )
  const [elegida, setElegida] = useState<string | undefined>(() => mia.numero ?? mia.letra)
  const talla = elegida && grupos.some((g) => g.tallas.includes(elegida)) ? elegida : undefined
  const lista = useMemo(() => (talla ? hay.filter((p) => tiene(p, talla)) : [...new Set([...destacados, ...hay])]), [talla, hay, destacados])
  const elegir = (t: string) => {
    const nueva = t === talla ? undefined : t
    setElegida(nueva)
    guardarTalla(nueva, claseDe(t))
  }
  if (!hay.length) return null
  return (
    <section aria-label="Compra por talla" className="contenido pt-14 md:pt-20">
      {grupos.length > 0 && (
        <>
          <h2 className="t-titulo">¿Qué talla eres?</h2>
          <div className="mt-5 grid gap-4 md:mt-7 lg:flex lg:gap-12">
            {grupos.map((g) => (
              <div key={g.c} role="group" aria-label={`Talla, ${g.t.toLowerCase()}`}>
                {grupos.length > 1 && <p className="mb-2 text-[15px] font-semibold">{g.t}</p>}
                <div className="flex flex-wrap">
                  {g.tallas.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={t === talla}
                      onClick={() => elegir(t)}
                      className="t-lona -mr-0.5 -mb-0.5 grid h-14 min-w-[52px] place-items-center border-2 border-texto px-2.5 text-[30px] transition-colors hover:bg-placa aria-pressed:bg-(--marca) aria-pressed:text-(--sobre-marca) md:h-[72px] md:min-w-[68px] md:text-[40px]"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <div className="mt-9 mb-4 flex min-h-11 items-end justify-between gap-5">
        <p className="text-[19px] font-semibold" role="status">
          {talla ? `Hay ${lista.length} en talla ${talla}` : "Lo más nuevo"}
        </p>
        {talla ? (
          <button type="button" onClick={() => elegir(talla)} className="min-h-11 underline decoration-2 underline-offset-[6px]">
            Quitar la talla
          </button>
        ) : (
          <VerTodo a={{ v: "todo" }}>Ver todo</VerTodo>
        )}
      </div>
      <div className="vitrina grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {lista.slice(0, 12).map((p) => (
          <TarjetaRopa key={p.id} p={p} />
        ))}
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- El próximo lanzamiento

const partes = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
}
const cuando = new Intl.DateTimeFormat("es-GT", { timeZone: "America/Guatemala", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hour12: true })

function Lanzamiento({ e }: { e: Estreno }) {
  const { sitio, avisar } = useTienda()
  const caja = useRef<HTMLElement>(null)
  // La fecha se escribe en hora de Guatemala, que no cambia en el año.
  const hora = useMemo(() => Date.parse(`${e.fecha}:00-06:00`), [e.fecha])
  const [t, setT] = useState(() => hora - Date.now())
  useEffect(() => {
    // El reloj solo corre mientras se ve.
    let reloj = 0
    const deja = caja.current
      ? alVer(caja.current, (seVe) => {
          clearInterval(reloj)
          setT(hora - Date.now())
          if (seVe) reloj = window.setInterval(() => setT(hora - Date.now()), 1000)
        })
      : undefined
    return () => {
      clearInterval(reloj)
      deja?.()
    }
  }, [hora])
  const ya = t <= 0
  const [d, h, m, s] = partes(t)
  const dia = cuando.format(hora).replace(",", "").replace(/\.$/, "")
  const mensaje = `Hola, avísenme cuando salga: ${e.titulo}.`
  const fondo = e.fondo ?? "#dcda45"
  const tinta = tintaSobre(fondo)
  return (
    <section ref={caja} aria-label="Próximo lanzamiento" className="relative mt-20 overflow-hidden md:mt-28" style={{ background: fondo, color: tinta }}>
      <div className="contenido relative z-10">
        <div className="pt-12 md:w-[52%] md:py-20">
          <h2 className="t-titulo max-w-[12ch] text-balance">{ya ? `${e.titulo}: ya salió` : e.titulo}</h2>
          <p className="mt-3 max-w-[38ch] font-medium">{e.texto || (ya ? "Pregunta por tu talla." : `Sale el ${dia}.`)}</p>
          {!ya && (
            <div role="timer" aria-label={`Faltan ${d} días, ${h} horas y ${m} minutos`} className="mt-7 flex gap-4 md:mt-9 md:gap-6">
              {(
                [
                  [d, "días"],
                  [h, "horas"],
                  [m, "min"],
                  [s, "seg"],
                ] as const
              ).map(([n, u]) => (
                <span key={u} aria-hidden="true">
                  <span className="t-lona flex text-[clamp(3.9rem,20vw,5.4rem)] md:text-[clamp(5rem,8vw,8rem)]">
                    {[...String(n).padStart(2, "0")].map((c, i) => (
                      <span key={i} className="w-[0.46em] text-center">
                        {c}
                      </span>
                    ))}
                  </span>
                  <span className="mt-1 block text-[14px] font-semibold">{u}</span>
                </span>
              ))}
            </div>
          )}
          {sitio.whatsapp ? (
            <a href={enlaceWa(sitio.whatsapp, mensaje)} target="_blank" rel="noopener" className="accion mt-8 inline-flex h-14 items-center px-7 text-[17px] hover:opacity-85" style={{ background: tinta, color: fondo }}>
              Avísame por WhatsApp
            </a>
          ) : (
            <button type="button" onClick={() => avisar("En tu tienda, este botón abre tu WhatsApp")} className="accion mt-8 h-14 px-7 text-[17px] hover:opacity-85" style={{ background: tinta, color: fondo }}>
              Avísame por WhatsApp
            </button>
          )}
        </div>
      </div>
      <Foto id={e.foto} alt={e.titulo} ratio={0.8} widths={[600, 900, 1300]} sizes="(min-width: 768px) 44vw, 100vw" className="aspect-4/5 w-full [mask-image:linear-gradient(to_bottom,transparent,#000_16%)] max-md:-mt-5 md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:h-full md:w-[44%] md:[mask-image:linear-gradient(to_right,transparent,#000_34%)] md:[object-position:50%_0%]" />
    </section>
  )
}

/** Las categorías, una por renglón, con su foto. */
function Puestos() {
  const { cats } = useVitrina()
  if (cats.length < 2) return null
  return (
    <nav aria-label="Explorar por categoría" className="contenido mt-20 md:mt-28">
      <ul className="border-t-2 border-texto">
        {cats.map((c) => (
          <li key={c.id} className="border-b-2 border-texto">
            <Enlace a={{ v: "categoria", id: c.id }} className="group relative flex w-full items-center gap-4 py-3 text-left transition-colors hover:bg-(--marca) hover:text-(--sobre-marca) md:gap-8 md:px-4">
              <span className="block w-16 shrink-0 overflow-hidden bg-placa md:w-24">
                <Foto id={c.foto || c.items.find((p) => p.foto)?.foto} alt="" ratio={1} widths={[130, 200, 300]} sizes="96px" className="aspect-square w-full" />
              </span>
              <span className="t-lona min-w-0 flex-1 text-[clamp(2.7rem,12vw,4rem)] md:text-[clamp(4rem,7.4vw,7.5rem)]">{c.nombre}</span>
              <ArrowRight className="size-7 shrink-0 transition-transform group-hover:translate-x-1.5 md:size-11" strokeWidth={2.4} />
            </Enlace>
          </li>
        ))}
      </ul>
    </nav>
  )
}

montar({ ratio: 0.8, Barra, Inicio, Producto: ProductoRopa, Tarjeta: TarjetaRopa, avisoPropio: true })
