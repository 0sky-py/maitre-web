import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { MapPin, MessageCircle } from "lucide-react"

import { colorDeBorde } from "@/armar/fotos"
import type { Lamina } from "@/armar/tipos"
import { cn } from "@/lib/utils"
import { rutaDe } from "@/tienda/carrusel"
import { useTienda, type Ruta } from "@/tienda/estado"
import { ICONO_RAZON } from "@/tienda/iconos"
import { Enlace } from "@/tienda/marco"
import { agotado, ahora, enOferta, enlaceWa, estadoHorario, gruposHorario, mapaDe } from "@/tienda/util"

/** Lo que casi todas las portadas necesitan: categorías con productos, lo nuevo y las ofertas. */
export function useVitrina() {
  const { sitio, productos } = useTienda()
  const cats = sitio.menu.filter((c) => c.items.length)
  const hay = productos.filter((p) => !agotado(p))
  const destacados = hay.filter((p) => p.destacado)
  return { cats, destacados: destacados.length ? destacados : hay.slice(0, 8), ofertas: hay.filter(enOferta) }
}

/** A dónde lleva una lámina y qué dice su botón. */
export function useDestino() {
  const { sitio } = useTienda()
  return (l: Lamina | undefined): { ruta: Ruta; texto: string } | null => {
    const ruta = rutaDe(l?.ir, sitio)
    if (!ruta) return null
    if (ruta.v === "categoria") return { ruta, texto: `Ver ${sitio.menu.find((c) => c.id === ruta.id)!.nombre.toLowerCase()}` }
    return { ruta, texto: ruta.v === "ofertas" ? "Ver ofertas" : ruta.v === "producto" ? "Ver la prenda" : "Ver todo" }
  }
}

export function Razones({ className, chica }: { className?: string; chica?: boolean }) {
  const { sitio } = useTienda()
  if (!sitio.razones?.length) return null
  return (
    <section aria-label={`Por qué ${sitio.nombre}`} className={cn("contenido", className)}>
      <ul className={cn("grid grid-cols-2 gap-x-6 gap-y-9 md:gap-x-10", sitio.razones.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
        {sitio.razones.map((r) => {
          const I = ICONO_RAZON[r.icono] ?? ICONO_RAZON.original
          return (
            <li key={r.titulo}>
              <I className="size-6" strokeWidth={1.4} />
              <h3 className={cn("mt-3 font-medium", !chica && "text-[19px]")}>{r.titulo}</h3>
              <p className="mt-1 text-[15px] leading-snug text-pretty text-suave">{r.texto}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Dirección, horario y WhatsApp. Sin local, solo invita a escribir. */
export function Visita({ titulo = "Visítanos", className, children }: { titulo?: string; className?: string; children?: ReactNode }) {
  const { sitio, origen, avisar } = useTienda()
  const estado = estadoHorario(sitio.horario)
  const hoy = ahora().dia
  const mapa = mapaDe(sitio)
  if (!sitio.direccion && !sitio.whatsapp && origen.tipo !== "demo") return null
  const boton = "accion inline-flex h-12 items-center gap-2 rounded-boton px-5 text-[16px] font-medium transition hover:opacity-85"
  const consulta = `Hola, vengo de la página de ${sitio.nombre}. Quiero hacer una consulta.`
  return (
    <section className={cn("contenido grid gap-10 md:grid-cols-2 md:gap-16", className)}>
      <div>
        <h2 className="t-titulo">{sitio.direccion ? titulo : "Escríbenos"}</h2>
        {children}
        {sitio.direccion && (
          <p className="mt-4 text-[19px] leading-snug">
            {sitio.direccion}
            {sitio.referencia && <span className="mt-1 block text-[15px] text-suave">{sitio.referencia}</span>}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-2.5">
          <a
            href={sitio.whatsapp ? enlaceWa(sitio.whatsapp, consulta) : undefined}
            role={sitio.whatsapp ? undefined : "button"}
            tabIndex={0}
            target="_blank"
            rel="noopener"
            onClick={(e) => {
              if (sitio.whatsapp) return
              e.preventDefault()
              avisar("En tu tienda, este botón abre tu WhatsApp")
            }}
            onKeyDown={(e) => !sitio.whatsapp && e.key === "Enter" && avisar("En tu tienda, este botón abre tu WhatsApp")}
            className={cn(boton, "cursor-pointer bg-boton text-sobre")}
          >
            <MessageCircle className="size-[18px]" strokeWidth={1.7} />
            Escribir por WhatsApp
          </a>
          {mapa && (
            <a href={mapa} target="_blank" rel="noopener" className={cn(boton, "bg-placa")}>
              <MapPin className="size-[18px]" strokeWidth={1.7} />
              Cómo llegar
            </a>
          )}
        </div>
      </div>
      <div className="self-end">
        {estado && (
          <p className="mb-2 flex items-center gap-2.5 text-[15px]">
            <span className={cn("size-2.5 rounded-full", estado.abierto ? "bg-[#30a14e]" : "bg-[#d79a2b]")} />
            {estado.texto}
          </p>
        )}
        <dl className="border-t text-[16px]">
          {gruposHorario(sitio.horario).map((g) => (
            <div key={g.ini} className={cn("flex justify-between gap-6 border-b py-3", hoy >= g.ini && hoy <= g.fin && "font-medium")}>
              <dt>{g.dias}</dt>
              <dd className="tabular-nums">{g.horas}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export const VerTodo = ({ a, children, className }: { a: Ruta; children: ReactNode; className?: string }) => (
  <Enlace a={a} className={cn("inline-flex min-h-11 shrink-0 items-center text-[16px] underline decoration-current/35 underline-offset-[6px] transition hover:decoration-current", className)}>
    {children}
  </Enlace>
)

/** true cuando la página ya bajó un poco: la barra deja de ser transparente. */
export function useBajo(limite = 40) {
  const [bajo, setBajo] = useState(false)
  const ultimo = useRef(false)
  useEffect(() => {
    const mira = () => {
      const v = scrollY > limite
      if (v !== ultimo.current) setBajo((ultimo.current = v))
    }
    mira()
    addEventListener("scroll", mira, { passive: true })
    return () => removeEventListener("scroll", mira)
  }, [limite])
  return bajo
}

/**
 * Tamaño para que un texto llene el ancho de su caja sin salirse (la caja lleva la clase @container).
 * En computadora va en una línea si es corto y en dos si es largo; en el celular manda la palabra más larga.
 * `em` es lo que mide en promedio una letra de esa tipografía y `tope`, lo más grande que puede ser, en % del ancho.
 */
export function medidaTitular(texto: string, em: number, tope: number, corto = 24) {
  const larga = Math.max(...texto.split(/\s+/).map((x) => x.length))
  const linea = texto.length <= corto ? texto.length : Math.max(larga, Math.ceil(texto.length / 2) + 2)
  const cabe = (letras: number) => `${Math.min(tope, 100 / (letras * em)).toFixed(2)}cqw`
  return { "--pc": cabe(linea), "--cel": cabe(larga * 1.08) } as CSSProperties
}

/** Un nombre largo va más chico en el celular, para que quepa entero entre los botones de la barra. */
export const medidaMarca = (nombre: string, em: number, base: number): CSSProperties => ({ fontSize: `clamp(17px, calc((100vw - 186px) / ${(Math.max(4, nombre.length) * em).toFixed(1)}), ${base}px)` })

/** El color del fondo de una foto, si no es casi blanco. Se mira el borde de una copia chica; si no se puede leer, "". */
export function useFondoDe(foto: string | undefined) {
  const [color, setColor] = useState("")
  useEffect(() => {
    let vivo = true
    setColor("")
    if (foto) void colorDeBorde(foto).then((c) => vivo && c && Math.min(...rgb(c)) < 205 && setColor(c))
    return () => {
      vivo = false
    }
  }, [foto])
  return color
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
/** Negro o blanco, lo que se lea mejor sobre ese color. */
export function tintaSobre(hex: string) {
  const [r, g, b] = rgb(hex)
  return 0.299 * r + 0.587 * g + 0.114 * b > 140 ? "#0d0d0e" : "#ffffff"
}
