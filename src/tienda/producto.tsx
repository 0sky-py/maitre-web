import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronLeft, MessageCircle, Minus, Plus, ShoppingBag, Store, Truck } from "lucide-react"

import { cn } from "@/lib/utils"
import { Repisa } from "@/componentes/repisa"
import { Galeria } from "./carrusel"
import { precioCon, useTienda } from "./estado"
import { Enlace } from "./marco"
import { BotonFavorito, Tarjeta, existencias } from "./tarjeta"
import { agotado, cuota, dinero, enOferta, enlaceWa, fotosDe, type Producto } from "./util"

export function PaginaProducto({ tecnica }: { tecnica: boolean }) {
  const { ruta, productos } = useTienda()
  const p = ruta.v === "producto" ? productos.find((x) => x.id === ruta.id) : undefined
  if (!p)
    return (
      <div className="contenido py-24">
        <h1 className="t-titulo">Este producto ya no está.</h1>
        <p className="mt-3 text-suave">Puede que lo hayan quitado o que el enlace sea viejo.</p>
        <Enlace a={{ v: "todo" }} className="mt-7 h-11 rounded-full bg-boton px-6 font-medium text-sobre">
          Ver todos los productos
        </Enlace>
      </div>
    )
  return <Ficha key={p.id} p={p} tecnica={tecnica} />
}

function Ficha({ p, tecnica }: { p: Producto; tecnica: boolean }) {
  const { sitio, productos, agregar, origen, avisar, conBolsa } = useTienda()
  const [color, setColor] = useState(p.colores?.[0]?.nombre)
  const [opciones, setOpciones] = useState(() => p.grupos?.map((g) => g.opciones[0].nombre))
  const [n, setN] = useState(1)
  const boton = useRef<HTMLButtonElement>(null)
  const [barra, setBarra] = useState(false)
  const cat = sitio.menu.find((c) => c.id === p.cat)
  const precio = precioCon(p, opciones)
  const antes = enOferta(p) ? p.antes! + (precio - p.precio) : 0
  const fuera = agotado(p)
  const tope = Math.min(p.quedan ?? 99, 99)
  const fotos = useMemo(() => fotosDe(p, color), [p, color])
  const detalle = [color, ...(opciones ?? [])].filter(Boolean).join(", ")
  const consulta = `Hola, me interesa: ${p.nombre}${detalle ? ` (${detalle})` : ""}, ${dinero(precio)}. ¿Lo tienen disponible?`
  const preguntar = () => (sitio.whatsapp ? void window.open(enlaceWa(sitio.whatsapp, consulta), "_blank", "noopener") : avisar("En tu tienda, este botón abre tu WhatsApp"))
  const meter = () => (conBolsa ? agregar(p, { color, opciones, n }) : preguntar())

  // En celular, el precio y el botón siguen a la vista cuando el botón principal ya pasó.
  useEffect(() => {
    const el = boton.current
    if (!el) return
    // Se estira hacia abajo para que solo deje de verse cuando queda arriba de la pantalla.
    const io = new IntersectionObserver(([e]) => setBarra(!e.isIntersecting), { rootMargin: "0px 0px 100000px 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const juntos = useMemo(() => {
    const extras = productos.filter((x) => x.cat !== p.cat && sitio.menu.find((c) => c.id === x.cat)?.extras)
    const mismos = productos.filter((x) => x.cat === p.cat && x.id !== p.id)
    return [...(cat?.extras ? [] : extras), ...mismos, ...(cat?.extras ? productos.filter((x) => x.destacado && x.cat !== p.cat) : [])].filter((x) => !agotado(x)).slice(0, 10)
  }, [productos, p, cat, sitio.menu])

  return (
    <>
      <div className="contenido pt-4 md:pt-8">
        {cat && (
          <Enlace a={{ v: "categoria", id: cat.id }} className="-ml-1.5 inline-flex min-h-11 items-center gap-1 text-[15px] text-enlace hover:underline">
            <ChevronLeft className="size-4" />
            {cat.nombre}
          </Enlace>
        )}
        <div className="mt-1 grid gap-9 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,1fr)] lg:gap-14">
          <div className="lg:sticky lg:top-20 lg:self-start">
            <Galeria fotos={fotos} nombre={p.nombre} />
          </div>

          <div className="lg:pt-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                {(p.etiqueta || (tecnica && p.marca)) && <p className="mb-2 text-[15px] font-medium text-oferta">{p.etiqueta ?? <span className="font-normal text-suave">{p.marca}</span>}</p>}
                <h1 className="text-[clamp(2rem,1.6rem+1.6vw,2.9rem)] leading-[1.06] font-semibold tracking-[-0.026em] text-balance">{p.nombre}</h1>
              </div>
              <BotonFavorito p={p} className="size-11 shrink-0 bg-placa" />
            </div>
            {p.desc && <p className="mt-4 text-[19px] leading-snug text-pretty text-suave">{p.desc}</p>}

            <div className="mt-6" role="status">
              <p className="text-[28px] leading-none font-semibold tracking-[-0.02em] tabular-nums">
                {dinero(precio)}
                {antes > 0 && (
                  <s className="ml-3 text-[19px] font-normal text-suave">
                    <span className="sr-only">Antes </span>
                    {dinero(antes)}
                  </s>
                )}
              </p>
              {!!sitio.cuotas && precio >= 500 && (
                <p className="mt-2 text-[15px] text-suave">
                  o {cuota(precio, sitio.cuotas)} al mes en {sitio.cuotas} cuotas
                </p>
              )}
            </div>

            {!!p.colores?.length && (
              <fieldset className="mt-8">
                <legend className="text-[17px] font-semibold">
                  Color: <span className="font-normal text-suave">{color}</span>
                </legend>
                <div className="mt-3.5 flex flex-wrap gap-3.5">
                  {p.colores.map((c) => (
                    <label key={c.nombre} title={c.nombre} className="cursor-pointer">
                      <input type="radio" name="color" value={c.nombre} checked={color === c.nombre} onChange={() => setColor(c.nombre)} className="peer sr-only" />
                      <span
                        className="block size-9 rounded-full inset-ring inset-ring-black/15 ring-2 ring-transparent ring-offset-3 ring-offset-fondo transition peer-checked:ring-texto peer-focus-visible:outline-3 peer-focus-visible:outline-offset-6 peer-focus-visible:outline-enlace"
                        style={{ background: c.hex }}
                      >
                        <span className="sr-only">{c.nombre}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {p.grupos?.map((g, gi) => (
              <fieldset key={g.nombre} className="mt-8">
                <legend className="text-[17px] font-semibold">{g.nombre}</legend>
                <div className={cn("mt-3.5 grid gap-2.5", g.opciones.length > 2 && g.opciones.every((o) => !o.mas) ? "grid-cols-2" : "")}>
                  {g.opciones.map((o) => (
                    <label key={o.nombre} className="cursor-pointer">
                      <input
                        type="radio"
                        name={`g${gi}`}
                        value={o.nombre}
                        checked={opciones?.[gi] === o.nombre}
                        onChange={() => setOpciones((prev) => prev?.map((x, k) => (k === gi ? o.nombre : x)))}
                        className="peer sr-only"
                      />
                      <span className="flex min-h-14 items-center justify-between gap-3 rounded-2xl px-4.5 py-2.5 inset-ring inset-ring-linea transition peer-checked:inset-ring-2 peer-checked:inset-ring-texto peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-enlace hover:inset-ring-suave">
                        <span className="font-medium">{o.nombre}</span>
                        {g.opciones.some((x) => x.mas) && <span className="text-[15px] text-suave tabular-nums">{o.mas ? `+${dinero(o.mas)}` : "Incluido"}</span>}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}

            <div className="mt-9 flex gap-3">
              {!fuera && conBolsa && <Cantidad n={n} setN={setN} tope={tope} />}
              <button ref={boton} type="button" disabled={fuera} onClick={meter} className="flex h-13 flex-1 items-center justify-center gap-2.5 rounded-full bg-boton px-6 font-medium text-sobre transition hover:opacity-90 disabled:bg-placa disabled:text-suave">
                {!fuera && (conBolsa ? <ShoppingBag className="size-[18px]" /> : <MessageCircle className="size-[18px]" />)}
                {fuera ? "Agotado" : conBolsa ? "Agregar a la bolsa" : "Preguntar por WhatsApp"}
              </button>
            </div>
            {(conBolsa || fuera) && (sitio.whatsapp || origen.tipo !== "publica") && (
              <button type="button" onClick={preguntar} className="mt-3 flex h-12 w-full items-center justify-center gap-2 font-medium text-enlace hover:underline">
                <MessageCircle className="size-[18px]" />
                {fuera ? "Preguntar cuándo llega" : "Preguntar por WhatsApp"}
              </button>
            )}

            <ul className="mt-6 grid gap-3.5 border-t pt-6 text-[15px]">
              {p.quedan !== undefined && !fuera && (
                <li className="flex items-center gap-3">
                  <span className={cn("mx-[5px] size-2.5 rounded-full", p.quedan <= 3 ? "bg-[#d79a2b]" : "bg-[#30b158]")} />
                  {existencias(p)} en tienda
                </li>
              )}
              {sitio.domicilio !== false && (
                <li className="flex items-start gap-3">
                  <Truck className="mt-0.5 size-5 shrink-0" strokeWidth={1.6} />
                  <span>
                    {sitio.envioGratis && precio >= sitio.envioGratis ? "Envío gratis" : sitio.envio === undefined ? "Envío a domicilio: te confirmamos el costo" : sitio.envio === 0 ? "Envío gratis" : `Envío por ${dinero(sitio.envio)}`}
                    {sitio.envio !== 0 && !!sitio.envioGratis && precio < sitio.envioGratis && `, gratis desde ${dinero(sitio.envioGratis)}`}
                  </span>
                </li>
              )}
              {sitio.recoger !== false && sitio.direccion && (
                <li className="flex items-start gap-3">
                  <Store className="mt-0.5 size-5 shrink-0" strokeWidth={1.6} />
                  Recógelo en {sitio.direccion}
                </li>
              )}
            </ul>
          </div>
        </div>

        {!!p.ficha?.length && (
          <section className="py-16 md:py-24">
            <h2 className="t-titulo">Ficha técnica.</h2>
            <dl className="mt-7 grid gap-x-14 border-t md:grid-cols-2">
              {p.ficha.map((d) => (
                <div key={d.t} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b py-4">
                  <dt className="text-suave">{d.t}</dt>
                  <dd className="font-medium">{d.v}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>

      {juntos.length > 0 && (
        <Repisa titulo={cat?.extras ? "También te puede gustar." : "Va bien con esto."} className={cn("bg-placa", !p.ficha?.length && "mt-16")}>
          {juntos.map((x) => (
            <Tarjeta key={x.id} p={x} tecnica={tecnica} className="placa-clara w-[min(66vw,250px)]" />
          ))}
        </Repisa>
      )}

      <div
        inert={!barra}
        className={cn(
          "fixed inset-x-0 bottom-0 z-20 border-t bg-fondo/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl transition duration-300 lg:hidden",
          !barra && "invisible translate-y-full"
        )}
      >
        <div className="contenido flex h-[72px] items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium">{p.nombre}</p>
            <p className="text-[15px] text-suave tabular-nums">{dinero(precio)}</p>
          </div>
          <button type="button" disabled={fuera} onClick={meter} className="h-11 shrink-0 rounded-full bg-boton px-5 font-medium text-sobre disabled:bg-placa disabled:text-suave">
            {fuera ? "Agotado" : conBolsa ? "Agregar" : "Preguntar"}
          </button>
        </div>
      </div>
    </>
  )
}

export function Cantidad({ n, setN, tope, chica }: { n: number; setN: (n: number) => void; tope: number; chica?: boolean }) {
  const b = cn("grid place-items-center rounded-full transition hover:bg-texto/8 disabled:opacity-30", chica ? "size-9" : "size-11")
  return (
    <div role="group" aria-label="Cantidad" className={cn("flex shrink-0 items-center rounded-full bg-placa", chica ? "h-9" : "h-13 px-1")}>
      <button type="button" className={b} onClick={() => setN(n - 1)} disabled={!chica && n <= 1} aria-label="Uno menos">
        <Minus className="size-4" />
      </button>
      <span className="min-w-6 text-center font-medium tabular-nums" aria-live="polite">
        {n}
      </span>
      <button type="button" className={b} onClick={() => setN(n + 1)} disabled={n >= tope} aria-label="Uno más">
        <Plus className="size-4" />
      </button>
    </div>
  )
}
