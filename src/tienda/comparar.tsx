import { X } from "lucide-react"

import { cn } from "@/lib/utils"
import { useTienda } from "./estado"
import { Foto } from "./foto"
import { Enlace } from "./marco"
import { Precio } from "./tarjeta"
import type { Producto } from "./util"

/** Barra de abajo con los productos marcados para comparar. */
export function BarraComparar() {
  const { comparando, comparar, productos, ruta } = useTienda()
  const lista = comparando.flatMap((id) => productos.find((p) => p.id === id) ?? [])
  const ver = lista.length > 0 && ruta.v !== "comparar" && ruta.v !== "producto"
  return (
    <div inert={!ver} className={cn("fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[calc(16px+env(safe-area-inset-bottom))] transition duration-300", !ver && "invisible translate-y-full opacity-0")}>
      <div className="flex items-center gap-2.5 rounded-full bg-texto p-2 text-fondo shadow-2xl shadow-black/40">
        {lista.map((p) => (
          <button key={p.id} type="button" onClick={() => comparar(p.id)} aria-label={`Quitar ${p.nombre} de la comparación`} className="group relative size-11 overflow-hidden rounded-full bg-placa">
            <Foto id={p.foto} alt="" widths={[88, 132]} sizes="44px" className="size-full" />
            <span className="absolute inset-0 grid place-items-center bg-black/55 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
              <X className="size-4 text-white" />
            </span>
          </button>
        ))}
        {lista.length < 2 ? (
          <span className="px-3 text-[15px]">Elige otro para comparar</span>
        ) : (
          <Enlace a={{ v: "comparar" }} className="h-11 rounded-full bg-fondo px-5 text-[15px] font-medium text-texto">
            Comparar {lista.length}
          </Enlace>
        )}
      </div>
    </div>
  )
}

export function Comparacion() {
  const { comparando, comparar, productos, ir } = useTienda()
  const lista = comparando.flatMap((id) => productos.find((p) => p.id === id) ?? [])
  const datos = [...new Set(lista.flatMap((p) => (p.ficha ?? []).map((d) => d.t)))]
  const valor = (p: Producto, t: string) => p.ficha?.find((d) => d.t === t)?.v ?? "No aplica"
  return (
    <div className="contenido pt-9 pb-20 md:pt-14">
      <h1 className="text-[clamp(2.1rem,1.6rem+2.4vw,3.5rem)] leading-[1.05] font-semibold tracking-[-0.028em]">
        Compara. <span className="text-suave">Lado a lado.</span>
      </h1>
      {lista.length === 0 ? (
        <div className="mt-6 pb-16">
          <p className="max-w-md text-[19px] text-suave">Toca Comparar en dos o tres productos y los ves aquí juntos.</p>
          <Enlace a={{ v: "todo" }} className="mt-7 h-11 rounded-full bg-boton px-6 font-medium text-sobre">
            Ver productos
          </Enlace>
        </div>
      ) : (
        <div className="-mx-5 mt-9 overflow-x-auto px-5">
          <table className="w-full min-w-[34rem] table-fixed text-left text-[15px]">
            <thead>
              <tr>
                {lista.map((p) => (
                  <th key={p.id} scope="col" className="pr-5 pb-6 align-top font-normal">
                    <span data-producto className="block">
                      <button type="button" onClick={(e) => ir({ v: "producto", id: p.id }, e.currentTarget)} className="block w-full text-left">
                        <span data-foto className="block max-w-[280px] overflow-hidden rounded-3xl bg-placa">
                          <Foto id={p.foto} alt="" sizes="320px" className="funde aspect-square w-full" />
                        </span>
                        <span className="mt-4 block text-[19px] leading-tight font-semibold tracking-[-0.015em]">{p.nombre}</span>
                      </button>
                    </span>
                    <Precio p={p} className="mt-2" />
                    <button type="button" onClick={() => comparar(p.id)} className="mt-2 min-h-9 text-enlace hover:underline">
                      Quitar
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            {datos.map((t) => {
              const distinto = new Set(lista.map((p) => valor(p, t))).size > 1
              return (
                <tbody key={t}>
                  <tr>
                    <th scope="rowgroup" colSpan={lista.length} className="border-t pt-4 text-[14px] font-normal text-suave">
                      {t}
                    </th>
                  </tr>
                  <tr>
                    {lista.map((p) => (
                      <td key={p.id} className={cn("pt-1 pr-5 pb-4 text-[17px]", distinto ? "font-semibold" : "text-suave")}>
                        {valor(p, t)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              )
            })}
          </table>
        </div>
      )}
    </div>
  )
}
