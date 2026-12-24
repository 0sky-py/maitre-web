import { useId, useState } from "react"
import { Check, ShoppingBag } from "lucide-react"

import { verFoto } from "@/armar/fotos"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { dinero } from "@/tienda/util"
import { Telefono } from "@/componentes/equipos"

/** Medida dentro del teléfono: 1 unidad = 1 px de un celular de 390 px de ancho. */
const u = (n: number) => `${(n * 0.241).toFixed(3)}cqw`

type Ficha = { nombre: string; precio: string; antes: string; oferta: boolean; hay: boolean }
const EJEMPLO: Ficha = { nombre: "MacBook Air de 13 pulgadas", precio: "9499", antes: "10499", oferta: false, hay: true }

/** El panel de verdad, en chico: lo que se escribe a la izquierda cambia en el teléfono. */
export function Panel() {
  const [f, setF] = useState(EJEMPLO)
  const [publicado, setPublicado] = useState(EJEMPLO)
  const id = useId()
  const poner = <K extends keyof Ficha>(k: K, v: Ficha[K]) => setF((x) => ({ ...x, [k]: v }))
  const cambio = JSON.stringify(f) !== JSON.stringify(publicado)
  const precio = Number(f.precio) || 0
  const antes = Number(f.antes) || 0
  const oferta = f.oferta && antes > precio && precio > 0
  const campo = "h-12 w-full rounded-xl border border-input bg-black/40 px-4 text-[17px] outline-none transition focus:border-foreground focus:ring-[3px] focus:ring-foreground/20"

  return (
    <section className="dark overflow-hidden bg-background text-foreground">
      <div className="contenido grid pt-20 md:pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:grid-rows-[auto_1fr] lg:gap-x-20">
        <div>
          <h2 className="t-portada text-balance">Cambia un precio. Ya está.</h2>
          <p className="mt-5 max-w-lg text-[19px] leading-snug text-pretty text-muted-foreground md:text-[21px]">
            Entras con tu correo, cambias lo que quieras desde el celular y publicas. Sin llamar a nadie y sin esperar. Haz la prueba:
          </p>
        </div>
        <div className="relative z-10 max-lg:order-3 max-lg:-mt-4 max-lg:pb-16 lg:pb-28">
          <form className="mx-auto grid max-w-lg gap-5 rounded-[28px] bg-card p-6 max-lg:shadow-[0_-24px_50px_-12px_#000] md:p-7 lg:mx-0 lg:mt-9" onSubmit={(e) => e.preventDefault()}>
            <div className="grid gap-2">
              <label htmlFor={`${id}n`} className="text-[15px] font-medium">
                Producto
              </label>
              <input id={`${id}n`} value={f.nombre} maxLength={60} onChange={(e) => poner("nombre", e.target.value)} className={campo} autoComplete="off" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label htmlFor={`${id}p`} className="text-[15px] font-medium">
                  Precio en quetzales
                </label>
                <input id={`${id}p`} inputMode="numeric" value={f.precio} onChange={(e) => poner("precio", e.target.value.replace(/\D/g, "").slice(0, 6))} className={cn(campo, "tabular-nums")} autoComplete="off" />
              </div>
              <div className={cn("grid gap-2 transition-opacity", !f.oferta && "opacity-45")}>
                <label htmlFor={`${id}a`} className="text-[15px] font-medium">
                  Precio anterior
                </label>
                <input id={`${id}a`} inputMode="numeric" disabled={!f.oferta} value={f.antes} onChange={(e) => poner("antes", e.target.value.replace(/\D/g, "").slice(0, 6))} className={cn(campo, "tabular-nums")} autoComplete="off" />
              </div>
            </div>
            <div className="grid gap-1">
              <Interruptor texto="En oferta" si={f.oferta} poner={(v) => poner("oferta", v)} />
              <Interruptor texto="Hay en existencia" si={f.hay} poner={(v) => poner("hay", v)} />
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Button size="lg" type="button" disabled={!cambio} onClick={() => setPublicado(f)}>
                Publicar cambios
              </Button>
              <p className="flex items-center gap-1.5 text-[15px] text-muted-foreground" role="status">
                {!cambio && f !== EJEMPLO ? (
                  <>
                    <Check className="size-4 text-jade" strokeWidth={2.5} /> Publicado
                  </>
                ) : cambio ? (
                  "Tienes cambios sin publicar"
                ) : (
                  ""
                )}
              </p>
            </div>
          </form>
        </div>

        <div className="flex justify-center max-lg:mt-10 max-lg:h-[min(146vw,650px)] max-lg:overflow-hidden lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-end">
          <div className="relative w-[min(76vw,340px)] lg:-mb-[26%] lg:w-[350px]" aria-hidden="true">
            <Telefono techo={{ fondo: "#ffffff", tinta: "#000000" }}>
              <div className="flex h-full flex-col bg-white text-[#1d1d1f]" style={{ fontSize: u(17) }}>
                <div className="flex items-center justify-between font-semibold" style={{ padding: `${u(10)} ${u(20)}`, fontSize: u(20) }}>
                  Titanio
                  <ShoppingBag strokeWidth={1.7} style={{ width: u(22), height: u(22) }} />
                </div>
                <div className="relative mx-auto overflow-hidden bg-[#f5f5f7]" style={{ width: u(350), height: u(350), borderRadius: u(26) }}>
                  <img src={verFoto("u:1611186871348-b1ce696e52c9", 800, 800)} alt="" loading="lazy" decoding="async" className={cn("size-full object-cover transition duration-500", !f.hay && "opacity-55 grayscale")} />
                  {(oferta || !f.hay) && (
                    <span className={cn("absolute rounded-full font-medium text-white", f.hay ? "bg-[#b64400]" : "bg-[#1d1d1f]")} style={{ top: u(14), left: u(14), padding: `${u(5)} ${u(12)}`, fontSize: u(14) }}>
                      {f.hay ? `Ahorra ${dinero(antes - precio)}` : "Agotado"}
                    </span>
                  )}
                </div>
                <div style={{ padding: `${u(20)} ${u(20)}` }}>
                  <p className="leading-[1.12] font-semibold tracking-[-0.025em] break-words" style={{ fontSize: u(28) }}>
                    {f.nombre || "Sin nombre"}
                  </p>
                  <p className="flex items-baseline tabular-nums" style={{ marginTop: u(10), gap: u(10), fontSize: u(21) }}>
                    <span className="font-medium">{dinero(precio)}</span>
                    {oferta && <s className="text-[#6e6e73]" style={{ fontSize: u(17) }}>{dinero(antes)}</s>}
                  </p>
                  {precio > 0 && (
                    <p className="text-[#6e6e73]" style={{ marginTop: u(4), fontSize: u(15) }}>
                      o {dinero(Math.ceil((precio / 12) * 100) / 100)} al mes en 12 cuotas
                    </p>
                  )}
                  <div className={cn("grid place-items-center rounded-full font-medium", f.hay ? "bg-[#0071e3] text-white" : "bg-[#f0f0f3] text-[#6e6e73]")} style={{ marginTop: u(20), height: u(52) }}>
                    {f.hay ? "Agregar a la bolsa" : "Avísame cuando haya"}
                  </div>
                </div>
              </div>
            </Telefono>
          </div>
        </div>
      </div>
    </section>
  )
}

function Interruptor({ texto, si, poner }: { texto: string; si: boolean; poner: (v: boolean) => void }) {
  return (
    <label className="flex h-11 cursor-pointer items-center justify-between text-[17px]">
      {texto}
      <span className="relative">
        <input type="checkbox" role="switch" checked={si} onChange={(e) => poner(e.target.checked)} className="peer absolute inset-0 cursor-pointer opacity-0" />
        <span className="block h-[31px] w-[51px] rounded-full bg-foreground/22 p-[2px] transition-colors duration-200 peer-checked:bg-[#1f9d6f] peer-focus-visible:ring-[3px] peer-focus-visible:ring-foreground/60">
          <span className={cn("block size-[27px] rounded-full bg-white shadow transition-transform duration-200", si && "translate-x-5")} />
        </span>
      </span>
    </label>
  )
}
