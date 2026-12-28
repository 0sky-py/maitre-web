import { useEffect, useMemo, useRef, useState, type ReactNode, type CSSProperties } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { ArrowRight, Heart, Menu, Search, ShoppingBag, X } from "lucide-react"

import { MARCA } from "@/lib/marca"
import { cn } from "@/lib/utils"
import { useTienda, type Ruta } from "./estado"
import { Foto } from "./foto"
import { iconoDe } from "./iconos"
import { buscar, dinero, enOferta, enlaceWa, estadoHorario, gruposHorario, mapaDe, redes } from "./util"

/** Enlace a otra vista de la tienda: se puede abrir en otra pestaña, y al tocarlo cambia sin recargar. */
export function Enlace({ a, children, className, onIr, ...resto }: { a: Ruta; children: ReactNode; className?: string; style?: React.CSSProperties; onIr?: () => void } & React.AriaAttributes) {
  const { ir } = useTienda()
  return (
    <button
      type="button"
      className={className}
      onClick={(e) => {
        onIr?.()
        ir(a, e.currentTarget)
      }}
      {...resto}
    >
      {children}
    </button>
  )
}

export function Marca({ className, style }: { className?: string; style?: CSSProperties }) {
  const { sitio } = useTienda()
  return (
    <Enlace a={{ v: "inicio" }} aria-label={`${sitio.nombre}, inicio`} className={cn("marca flex min-w-0 items-center gap-2.5 text-[21px] font-semibold tracking-[-0.03em]", className)} style={style}>
      {sitio.logo ? <Foto id={sitio.logo} alt="" sizes="120px" className="h-8 w-auto max-w-36 !object-contain" /> : <span className="truncate">{sitio.nombre}</span>}
    </Enlace>
  )
}

export type EnlaceBarra = { t: string; r: Ruta }

/** Las categorías con productos y, si hay, las ofertas. "activa" dice cuál se está viendo. */
export function useEnlaces(tecnica = false) {
  const { sitio, ruta, productos } = useTienda()
  const ofertas: EnlaceBarra[] = productos.some(enOferta) ? [{ t: "Ofertas", r: { v: "ofertas" } }] : []
  const lineas: EnlaceBarra[] = sitio.menu.filter((c) => c.items.length).map((c) => ({ t: c.nombre, r: { v: "categoria", id: c.id } }))
  const enlaces = tecnica ? [...ofertas, ...lineas] : [...lineas, ...ofertas]
  const activa = (r: Ruta) => r.v === ruta.v && ("id" in r ? "id" in ruta && r.id === ruta.id : true)
  return { enlaces, activa }
}

export function Barra({ tecnica }: { tecnica: boolean }) {
  const { unidades, setBolsa, favoritos, conBolsa } = useTienda()
  const [menu, setMenu] = useState(false)
  const [busca, setBusca] = useState(false)
  const { enlaces, activa } = useEnlaces(tecnica)
  const icono = "relative grid size-11 place-items-center rounded-boton transition hover:bg-texto/7"

  return (
    <header className="sticky top-0 z-30 barra-fija border-b border-linea/60 [--barra:var(--fondo)]" style={{ viewTransitionName: "barra" }}>
      <div className="contenido flex h-14 items-center gap-2 md:gap-4">
        <button type="button" onClick={() => setMenu(true)} aria-label="Abrir el menú" className={cn(icono, "-ml-3", !tecnica && "lg:hidden")}>
          <Menu className="size-[22px]" strokeWidth={1.75} />
        </button>
        <Marca className="max-md:flex-1" />
        {tecnica ? (
          <button
            type="button"
            onClick={() => setBusca(true)}
            className="mx-auto hidden h-10 w-full max-w-xl items-center gap-3 rounded-boton bg-placa px-4 text-left text-[15px] text-suave transition hover:bg-tarjeta md:flex"
          >
            <Search className="size-4" />
            Busca un producto, una marca o un dato, como AM5
          </button>
        ) : (
          <nav aria-label="Categorías" className="mx-auto hidden items-center gap-1 lg:flex">
            {enlaces.slice(0, 8).map((e) => (
              <Enlace key={e.t} a={e.r} aria-current={activa(e.r) ? "page" : undefined} className={cn("h-9 rounded-boton px-3 text-[14px] whitespace-nowrap transition hover:bg-texto/7", activa(e.r) ? "font-semibold" : "text-texto/80")}>
                {e.t}
              </Enlace>
            ))}
          </nav>
        )}
        <div className={cn("-mr-3 flex items-center", !tecnica && "md:ml-auto lg:ml-0")}>
          {tecnica && (
            <Enlace a={{ v: "arma" }} className="mr-1 hidden h-10 rounded-boton bg-boton px-4 text-[15px] font-medium whitespace-nowrap text-sobre transition hover:opacity-90 md:block">
              Arma tu PC
            </Enlace>
          )}
          <button type="button" onClick={() => setBusca(true)} aria-label="Buscar" className={cn(icono, tecnica && "md:hidden")}>
            <Search className="size-5" strokeWidth={1.75} />
          </button>
          <Enlace a={{ v: "favoritos" }} aria-label={`Favoritos (${favoritos.length})`} className={cn(icono, "max-[359px]:hidden")}>
            <Heart className="size-5" strokeWidth={1.75} />
            {favoritos.length > 0 && <span className="absolute top-2 right-2 size-2 rounded-full bg-[#e0344b]" />}
          </Enlace>
          {conBolsa && <button type="button" onClick={() => setBolsa(true)} aria-label={`Bolsa, ${unidades} ${unidades === 1 ? "producto" : "productos"}`} className={icono}>
            <ShoppingBag className="size-5" strokeWidth={1.75} />
            {unidades > 0 && (
              <span key={unidades} className="absolute top-1 right-0.5 grid h-[18px] min-w-[18px] animate-[salto_0.35s_ease] place-items-center rounded-full bg-boton px-1 text-[11px] leading-none font-semibold text-sobre tabular-nums">
                {unidades}
              </span>
            )}
          </button>}
        </div>
      </div>
      {tecnica && (
        <nav aria-label="Categorías" className="repisa flex overflow-x-auto pb-1.5 max-xl:[mask-image:linear-gradient(to_right,#000_calc(100%-64px),transparent)] max-md:hidden">
          {enlaces.map((e) => (
            <Enlace key={e.t} a={e.r} aria-current={activa(e.r) ? "page" : undefined} className={cn("h-9 rounded-boton px-2.5 text-[13.5px] whitespace-nowrap transition first:-ml-2.5 hover:bg-texto/8", activa(e.r) ? "bg-texto/10 font-medium" : "text-texto/80", e.t === "Ofertas" && "text-oferta")}>
              {e.t}
            </Enlace>
          ))}
        </nav>
      )}
      <MenuMovil abierto={menu} cambiar={setMenu} enlaces={enlaces} tecnica={tecnica} />
      <Buscador abierto={busca} cambiar={setBusca} />
    </header>
  )
}

export function MenuMovil({ abierto, cambiar, enlaces, tecnica }: { abierto: boolean; cambiar: (v: boolean) => void; enlaces: EnlaceBarra[]; tecnica?: boolean }) {
  const { sitio } = useTienda()
  const cerrar = () => cambiar(false)
  const estado = estadoHorario(sitio.horario)
  return (
    <Dialog.Root open={abierto} onOpenChange={cambiar}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 flex w-full flex-col overflow-y-auto bg-fondo duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 sm:max-w-sm sm:data-[state=closed]:slide-out-to-left sm:data-[state=open]:slide-in-from-left"
        >
          <div className="flex h-14 shrink-0 items-center justify-between px-5">
            <Dialog.Title className="marca text-[21px] font-semibold tracking-[-0.03em]">{sitio.nombre}</Dialog.Title>
            <Dialog.Close aria-label="Cerrar el menú" className="-mr-3 grid size-11 place-items-center rounded-boton hover:bg-texto/7">
              <X className="size-6" strokeWidth={1.5} />
            </Dialog.Close>
          </div>
          <nav aria-label="Menú" className="grid px-5 pt-3 pb-8">
            {tecnica && (
              <Enlace a={{ v: "arma" }} onIr={cerrar} className="mb-4 h-12 rounded-boton bg-boton text-[17px] font-medium text-sobre">
                Arma tu PC
              </Enlace>
            )}
            {enlaces.map((e) => {
              const I = iconoDe(e.t)
              return (
                <Enlace key={e.t} a={e.r} onIr={cerrar} className={cn("t-menu flex min-h-12 items-center gap-3.5 text-left", tecnica && "text-[19px]")}>
                  {tecnica && e.t !== "Ofertas" && <I className="size-5 text-suave" strokeWidth={1.75} />}
                  {e.t}
                </Enlace>
              )
            })}
            <Enlace a={{ v: "todo" }} onIr={cerrar} className="mt-4 min-h-11 text-left text-suave">
              Ver todos los productos
            </Enlace>
            <Enlace a={{ v: "favoritos" }} onIr={cerrar} className="min-h-11 text-left text-suave">
              Favoritos
            </Enlace>
            {(sitio.direccion || estado) && (
              <p className="mt-5 border-t pt-5 text-[15px] text-suave">
                {sitio.direccion}
                {estado && <span className="mt-1 block">{estado.texto}</span>}
              </p>
            )}
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function Buscador({ abierto, cambiar }: { abierto: boolean; cambiar: (v: boolean) => void }) {
  const { sitio, productos, ir } = useTienda()
  const [q, setQ] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const hallados = useMemo(() => buscar(productos, sitio, q), [productos, sitio, q])
  useEffect(() => {
    if (abierto) setQ("")
  }, [abierto])
  const cerrar = () => cambiar(false)
  const todosLosResultados = () => {
    if (!q.trim()) return
    cerrar()
    ir({ v: "buscar", id: q.trim() })
  }
  return (
    <Dialog.Root open={abierto} onOpenChange={cambiar}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/35 backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            input.current?.focus()
          }}
          className="fixed inset-x-0 top-0 z-50 max-h-[100dvh] overflow-y-auto bg-fondo pb-8 shadow-2xl duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-4 max-md:h-[100dvh] md:pb-12"
        >
          <Dialog.Title className="sr-only">Buscar en la tienda</Dialog.Title>
          <div className="mx-auto max-w-3xl px-5">
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault()
                todosLosResultados()
              }}
              className="flex h-20 items-center gap-3 border-b md:h-24"
            >
              <Search className="size-6 shrink-0 text-suave" strokeWidth={1.75} />
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Buscar"
                placeholder={`Buscar en ${sitio.nombre}`}
                enterKeyHint="search"
                className="t-menu h-full min-w-0 flex-1 bg-transparent text-[24px] outline-none placeholder:text-suave/70"
              />
              <Dialog.Close aria-label="Cerrar la búsqueda" className="-mr-2 grid size-11 shrink-0 place-items-center rounded-boton hover:bg-texto/7">
                <X className="size-6" strokeWidth={1.5} />
              </Dialog.Close>
            </form>
            <div className="pt-6">
              {!q.trim() ? (
                <>
                  <p className="mb-2 text-[13px] text-suave">Ir directo a</p>
                  <ul className="grid sm:grid-cols-2">
                    {sitio.menu
                      .filter((c) => c.items.length)
                      .map((c) => (
                        <li key={c.id}>
                          <Enlace a={{ v: "categoria", id: c.id }} onIr={cerrar} className="flex min-h-11 w-full items-center gap-3 text-left font-medium hover:text-enlace">
                            <ArrowRight className="size-4 text-suave" />
                            {c.nombre}
                          </Enlace>
                        </li>
                      ))}
                  </ul>
                </>
              ) : hallados.length ? (
                <>
                  <ul className="grid gap-1">
                    {hallados.slice(0, 6).map((p) => (
                      <li key={p.id} data-producto>
                        <Enlace a={{ v: "producto", id: p.id }} onIr={cerrar} className="flex w-full items-center gap-4 rounded-campo p-2 text-left hover:bg-placa">
                          <span className="shrink-0 overflow-hidden rounded-xl bg-placa">
                            <Foto id={p.foto} alt="" widths={[120, 180]} sizes="56px" className="funde size-14" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-medium">{p.nombre}</span>
                            <span className="block truncate text-[14px] text-suave">{p.desc}</span>
                          </span>
                          <span className="shrink-0 font-medium tabular-nums">{dinero(p.precio)}</span>
                        </Enlace>
                      </li>
                    ))}
                  </ul>
                  <button type="button" onClick={todosLosResultados} className="mt-4 min-h-11 font-medium text-enlace hover:underline">
                    Ver {hallados.length === 1 ? "el resultado" : `los ${hallados.length} resultados`}
                  </button>
                </>
              ) : (
                <p className="text-suave">
                  No encontramos “{q.trim()}”. Prueba con otra palabra
                  {sitio.whatsapp ? (
                    <>
                      {" o "}
                      <a className="text-enlace underline-offset-4 hover:underline" href={enlaceWa(sitio.whatsapp, `Hola, busco: ${q.trim()}. ¿Lo tienen?`)} target="_blank" rel="noopener">
                        pregúntanos por WhatsApp
                      </a>
                    </>
                  ) : null}
                  .
                </p>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function Pie() {
  const { sitio, origen, productos, avisar, ruta } = useTienda()
  const mapa = mapaDe(sitio)
  const cats = sitio.menu.filter((c) => c.items.length)
  const demo = origen.tipo === "demo"
  const deApple = productos.some((p) => p.marca === "Apple")
  return (
    <footer className="pie mt-10 bg-placa text-[14px] text-suave">
      <div className="contenido grid grid-cols-2 gap-x-6 gap-y-10 py-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:gap-x-10">
        <div className="max-lg:col-span-2">
          <p className="marca text-[19px] font-semibold tracking-[-0.02em] text-texto">{sitio.nombre}</p>
          {sitio.eslogan && <p className="mt-2 max-w-xs leading-relaxed">{sitio.eslogan}</p>}
        </div>
        <nav aria-label="Comprar">
          <p className="font-semibold text-texto">Comprar</p>
          <ul className="mt-2">
            {cats.slice(0, 7).map((c) => (
              <li key={c.id}>
                <Enlace a={{ v: "categoria", id: c.id }} className="min-h-8 text-left hover:text-texto hover:underline">
                  {c.nombre}
                </Enlace>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="font-semibold text-texto">Contacto</p>
          <ul className="mt-2 [&_a]:inline-flex [&_a]:min-h-8 [&_a]:items-center [&_a:hover]:text-texto [&_a:hover]:underline">
            {(sitio.whatsapp || demo) && (
              <li>
                {sitio.whatsapp ? (
                  <a href={enlaceWa(sitio.whatsapp, `Hola, vengo de la página de ${sitio.nombre}.`)} target="_blank" rel="noopener">
                    WhatsApp
                  </a>
                ) : (
                  <button type="button" className="min-h-8 hover:text-texto hover:underline" onClick={() => avisar("En tu tienda, este enlace abre tu WhatsApp")}>
                    WhatsApp
                  </button>
                )}
              </li>
            )}
            {mapa && (
              <li>
                <a href={mapa} target="_blank" rel="noopener">
                  Cómo llegar
                </a>
              </li>
            )}
            {redes(sitio).map((r) => (
              <li key={r.nombre}>
                <a href={r.href} target="_blank" rel="noopener">
                  {r.nombre}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {/* En la portada, en pantallas chicas, el horario acaba de salir justo arriba. */}
        <div className={cn("max-lg:col-span-2", ruta.v === "inicio" && "max-lg:hidden")}>
          <p className="font-semibold text-texto">Horario</p>
          <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5">
            {gruposHorario(sitio.horario).map((g) => (
              <div key={g.ini} className="contents">
                <dt>{g.dias}</dt>
                <dd className="text-right tabular-nums">{g.horas}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="contenido">
        <div className="flex flex-col gap-1.5 border-t py-6 text-[12.5px] leading-relaxed md:flex-row md:justify-between md:gap-8">
          <p className="max-w-3xl">
            Los precios pueden cambiar sin aviso y dependen de las existencias.{!!sitio.cuotas && " Las cuotas dependen de tu banco."}
            {deApple && " Apple, iPhone, Mac, iPad, Apple Watch y AirPods son marcas de Apple Inc."}
            {demo && " Tienda ficticia: los productos y precios son de ejemplo, y las fotos son de Unsplash y Pexels."}
          </p>
          <p className="shrink-0">
            Página hecha con{" "}
            <a href="../" className="underline underline-offset-4 hover:text-texto">
              {MARCA}
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
