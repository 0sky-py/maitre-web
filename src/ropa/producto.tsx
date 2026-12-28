import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronLeft, MessageCircle, Store, Truck } from "lucide-react"

import { cn } from "@/lib/utils"
import { alVer } from "@/lib/ver"
import { Repisa } from "@/componentes/repisa"
import { precioCon, useTienda } from "@/tienda/estado"
import { Foto } from "@/tienda/foto"
import { Enlace } from "@/tienda/marco"
import { usePiel } from "@/tienda/piel"
import { BotonFavorito } from "@/tienda/tarjeta"
import { agotado, describir, dinero, enOferta, enlaceWa, fotosDe, quedaDe, tallasDe, type Producto } from "@/tienda/util"
import { BotonCita } from "./cita"
import { FotoLook, prendasDe } from "./looks"
import { GuiaTallas, Tallas, conTalla, guardarTalla, miTallaEn, useMiTalla } from "./tallas"

export function ProductoRopa() {
  const { ruta, productos } = useTienda()
  const p = ruta.v === "producto" ? productos.find((x) => x.id === ruta.id) : undefined
  if (!p)
    return (
      <div className="contenido py-24">
        <h1 className="t-titulo">Esta prenda ya no está.</h1>
        <p className="mt-3 text-suave">Puede que se haya vendido o que el enlace sea viejo.</p>
        <Enlace a={{ v: "todo" }} className="mt-7 h-12 rounded-boton bg-boton px-6 font-medium text-sobre">
          Ver todo
        </Enlace>
      </div>
    )
  return <Ficha key={p.id} p={p} />
}

function Ficha({ p }: { p: Producto }) {
  const { sitio, productos, agregar, origen, avisar, conBolsa } = useTienda()
  const { Tarjeta } = usePiel()
  const mia = useMiTalla()
  const tallas = tallasDe(p)
  const [color, setColor] = useState(p.colores?.[0]?.nombre)
  // La talla empieza elegida solo si la persona ya eligió la suya antes, y hay.
  const [talla, setTalla] = useState<string | undefined>(() => miTallaEn(p, mia))
  const [falta, setFalta] = useState(false)
  const [otras, setOtras] = useState<Record<string, string>>({})
  const boton = useRef<HTMLButtonElement>(null)
  const zona = useRef<HTMLDivElement>(null)
  const [barra, setBarra] = useState(false)

  const cat = sitio.menu.find((c) => c.id === p.cat)
  const opciones = useMemo(() => {
    const base = talla ? conTalla(p, talla) : p.grupos?.map((g) => g.opciones[0].nombre)
    return base?.map((x, i) => (p.grupos![i] === tallas ? x : (otras[p.grupos![i].nombre] ?? x)))
  }, [p, talla, otras, tallas])
  const precio = precioCon(p, opciones)
  const antes = enOferta(p) ? p.antes! + (precio - p.precio) : 0
  const fuera = agotado(p)
  const quedan = talla || !tallas ? quedaDe(p, opciones) : undefined
  const fotos = useMemo(() => fotosDe(p, color), [p, color])
  const detalle = describir(p, color, talla || !tallas ? opciones : undefined)
  const consulta = `Hola, me interesa: ${p.nombre}${detalle ? ` (${detalle})` : ""}, ${dinero(precio)}. ¿Lo tienen disponible?`
  const preguntar = () => (sitio.whatsapp ? void window.open(enlaceWa(sitio.whatsapp, consulta), "_blank", "noopener") : avisar("En tu tienda, este botón abre tu WhatsApp"))
  const meter = () => {
    if (!conBolsa) return preguntar()
    if (tallas && !talla) {
      setFalta(true)
      zona.current?.scrollIntoView({ block: "center", behavior: "smooth" })
      zona.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus({ preventScroll: true })
      return
    }
    agregar(p, { color, opciones })
  }

  useEffect(() => {
    const el = boton.current
    if (!el) return
    return alVer(el, (seVe) => setBarra(!seVe), { rootMargin: "0px 0px 100000px 0px" })
  }, [])

  const look = useMemo(() => sitio.looks?.find((l) => l.puntos.some((q) => q.p === p.id) && l.puntos.length > 1), [sitio.looks, p.id])
  const delLook = look ? prendasDe(look, productos).filter((x) => x.p.id !== p.id && !agotado(x.p)) : []
  const parecidos = useMemo(() => {
    const extras = productos.filter((x) => x.cat !== p.cat && sitio.menu.find((c) => c.id === x.cat)?.extras)
    const mismos = productos.filter((x) => x.cat === p.cat && x.id !== p.id)
    return [...mismos, ...extras, ...productos.filter((x) => x.destacado && x.cat !== p.cat)].filter((x, i, l) => x.id !== p.id && !agotado(x) && l.indexOf(x) === i).slice(0, 8)
  }, [productos, p, sitio.menu])

  const texto = fuera ? "Agotado" : conBolsa ? "Agregar a la bolsa" : "Preguntar por WhatsApp"
  return (
    <>
      <div className="lg:contenido lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,1fr)] lg:gap-14 lg:pt-6">
        <Fotos key={fotos.join()} fotos={fotos} nombre={p.nombre} />

        <div className="px-5 pt-6 md:px-8 lg:px-0 lg:pt-0">
          <div className="lg:sticky lg:top-24">
            {cat && (
              <Enlace a={{ v: "categoria", id: cat.id }} className="-ml-1 inline-flex min-h-11 items-center gap-1 text-[15px] text-suave hover:text-texto">
                <ChevronLeft className="size-4" />
                {cat.nombre}
              </Enlace>
            )}
            <div className="mt-1 flex items-start justify-between gap-4">
              <h1 className="t-producto text-balance">{p.nombre}</h1>
              <BotonFavorito p={p} className="-mt-1 -mr-2 size-11 shrink-0 bg-transparent backdrop-blur-none" />
            </div>
            <p className="mt-3 text-[21px] tabular-nums" role="status">
              {antes > 0 && (
                <s className="mr-3 text-suave">
                  <span className="sr-only">Antes </span>
                  {dinero(antes)}
                </s>
              )}
              <span className={cn("font-medium", antes > 0 && "text-oferta")}>{dinero(precio)}</span>
            </p>
            {p.desc && <p className="mt-5 max-w-[46ch] text-pretty">{p.desc}</p>}

            {!!p.colores?.length && (
              <fieldset className="mt-7">
                <legend className="text-[15px]">
                  Color: <span className="text-suave">{color}</span>
                </legend>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {p.colores.map((c) => (
                    <label key={c.nombre} title={c.nombre} className="relative cursor-pointer">
                      <input type="radio" name="color" value={c.nombre} checked={color === c.nombre} onChange={() => setColor(c.nombre)} className="peer sr-only" />
                      {c.fotos?.[0] ? (
                        <span className="block w-14 overflow-hidden rounded-[min(var(--radius-foto),10px)] outline-1 outline-offset-2 outline-transparent transition peer-checked:outline-texto peer-focus-visible:outline-3 peer-focus-visible:outline-enlace">
                          <Foto id={c.fotos[0]} alt="" ratio={0.75} widths={[112, 168]} sizes="56px" className="aspect-3/4 w-full" />
                        </span>
                      ) : (
                        <span className="block size-10 rounded-full inset-ring inset-ring-black/15 outline-1 outline-offset-2 outline-transparent transition peer-checked:outline-texto peer-focus-visible:outline-3 peer-focus-visible:outline-enlace" style={{ background: c.hex }} />
                      )}
                      <span className="sr-only">{c.nombre}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {tallas && (
              <div ref={zona} className="mt-7">
                <div className="flex items-center justify-between gap-4">
                  <p className={cn("text-[15px]", falta && !talla && "font-medium text-error")} role={falta && !talla ? "alert" : undefined}>
                    {falta && !talla ? "Elige tu talla para agregarla." : tallas.nombre}
                  </p>
                  <GuiaTallas p={p} />
                </div>
                <div className="mt-1.5">
                  <Tallas
                    opciones={tallas.opciones}
                    valor={talla}
                    nombre={tallas.nombre}
                    onCambio={(t) => {
                      setTalla(t)
                      setFalta(false)
                      guardarTalla(t)
                    }}
                  />
                </div>
              </div>
            )}
            {p.grupos
              ?.filter((g) => g !== tallas)
              .map((g) => (
                <div key={g.nombre} className="mt-7">
                  <p className="mb-3 text-[15px]">{g.nombre}</p>
                  <Tallas opciones={g.opciones} valor={otras[g.nombre] ?? g.opciones[0].nombre} nombre={g.nombre} onCambio={(v) => setOtras((o) => ({ ...o, [g.nombre]: v }))} />
                </div>
              ))}

            {!fuera && quedan !== undefined && quedan <= 3 && <p className="mt-4 text-[15px] text-oferta">{quedan === 1 ? "Queda una" : `Quedan ${quedan}`}{talla ? ` en talla ${talla}` : ""}.</p>}

            <button ref={boton} type="button" disabled={fuera} onClick={meter} className="accion mt-6 flex h-14 w-full items-center justify-center gap-2.5 rounded-boton bg-boton px-6 text-[17px] font-medium text-sobre transition hover:opacity-90 disabled:bg-placa disabled:text-suave">
              {texto}
            </button>
            {(conBolsa || fuera) && (sitio.whatsapp || origen.tipo !== "publica") && (
              <button type="button" onClick={preguntar} className="mt-1.5 flex h-12 w-full items-center justify-center gap-2 text-[16px] hover:underline hover:underline-offset-4">
                <MessageCircle className="size-[18px]" strokeWidth={1.7} />
                {fuera ? "Preguntar cuándo llega" : "Preguntar por WhatsApp"}
              </button>
            )}
            {sitio.citas && !fuera && <BotonCita p={p} />}

            <ul className="mt-4 grid gap-3 border-t pt-5 text-[15px]">
              {sitio.domicilio !== false && (
                <li className="flex items-start gap-3">
                  <Truck className="mt-0.5 size-5 shrink-0" strokeWidth={1.5} />
                  <span>
                    {sitio.envioGratis && precio >= sitio.envioGratis ? "Envío gratis" : sitio.envio === undefined ? "Envío a domicilio: te confirmamos el costo" : sitio.envio === 0 ? "Envío gratis" : `Envío por ${dinero(sitio.envio)}`}
                    {sitio.envio !== 0 && !!sitio.envioGratis && precio < sitio.envioGratis && `, gratis desde ${dinero(sitio.envioGratis)}`}
                  </span>
                </li>
              )}
              {sitio.recoger !== false && sitio.direccion && (
                <li className="flex items-start gap-3">
                  <Store className="mt-0.5 size-5 shrink-0" strokeWidth={1.5} />
                  Recoge en {sitio.direccion}
                </li>
              )}
            </ul>

            {!!p.ficha?.length && (
              <dl className="mt-5 border-t">
                {p.ficha.map((d) => (
                  <div key={d.t} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b py-3 text-[15px] last:border-0">
                    <dt className="text-suave">{d.t}</dt>
                    <dd>{d.v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>

      {look && delLook.length > 0 && (
        <section aria-label="Completa el look" className="contenido mt-16 grid gap-8 md:mt-24 md:grid-cols-2 md:gap-12">
          <FotoLook look={look} className="aspect-4/5 w-full" />
          <div className="self-center">
            <h2 className="t-titulo">Completa el look</h2>
            <div className="mt-6 grid grid-cols-2 gap-4 md:gap-6">
              {delLook.slice(0, 4).map((x) => (
                <Tarjeta key={x.p.id} p={x.p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {parecidos.length > 0 && (
        <Repisa titulo="También te puede gustar" className="mt-10 md:mt-16">
          {parecidos.map((x) => (
            <Tarjeta key={x.id} p={x} className="w-[min(60vw,270px)]" />
          ))}
        </Repisa>
      )}

      <div
        inert={!barra}
        className={cn("fixed inset-x-0 bottom-0 z-20 border-t bg-fondo pb-[env(safe-area-inset-bottom)] transition duration-300 lg:hidden", !barra && "invisible translate-y-full")}
      >
        <div className="contenido flex h-[72px] items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium">{p.nombre}</p>
            <p className="text-[15px] text-suave tabular-nums">
              {dinero(precio)}
              {talla && `, talla ${talla}`}
            </p>
          </div>
          <button type="button" disabled={fuera} onClick={meter} className="accion h-12 shrink-0 rounded-boton bg-boton px-5 font-medium text-sobre disabled:bg-placa disabled:text-suave">
            {fuera ? "Agotado" : !conBolsa ? "Preguntar" : tallas && !talla ? "Elegir talla" : "Agregar"}
          </button>
        </div>
      </div>
    </>
  )
}

/** Las fotos: en el celular se deslizan de lado a lado; en computadora se ven todas en dos columnas. */
function Fotos({ fotos, nombre }: { fotos: string[]; nombre: string }) {
  const { ratio } = usePiel()
  const pista = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const lista = fotos.length ? fotos : [""]
  return (
    <div className="relative">
      <div
        ref={pista}
        role="group"
        aria-label={`Fotos de ${nombre}`}
        tabIndex={lista.length > 1 ? 0 : undefined}
        onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className={cn("flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] lg:grid lg:gap-2 lg:overflow-visible [&::-webkit-scrollbar]:hidden", lista.length > 1 && "lg:grid-cols-2")}
      >
        {lista.map((f, k) => (
          <div key={f + k} className={cn("isolate w-full flex-none snap-center overflow-hidden bg-placa lg:rounded-foto", lista.length % 2 === 1 && k === 0 && lista.length > 1 && "lg:col-span-2")}>
            <Foto
              id={f}
              alt={k === 0 ? nombre : `${nombre}, foto ${k + 1}`}
              ratio={ratio}
              prioridad={k === 0}
              widths={[480, 800, 1200]}
              sizes="(min-width: 1024px) 640px, 100vw"
              className="foto-prenda w-full"
              style={{ aspectRatio: ratio, ...(k === 0 ? { viewTransitionName: "foto" } : {}) }}
            />
          </div>
        ))}
      </div>
      {lista.length > 1 && (
        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5 lg:hidden" aria-hidden="true">
          {lista.map((f, k) => (
            <span key={f + k} className={cn("h-1 rounded-full bg-texto transition-all duration-300", k === i ? "w-6" : "w-1.5 opacity-35")} />
          ))}
        </div>
      )}
    </div>
  )
}
