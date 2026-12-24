import { useMemo } from "react"
import { ArrowRight, MapPin, MessageCircle, Store } from "lucide-react"

import { cn } from "@/lib/utils"
import { ArmaResumen } from "./arma"
import { Repisa } from "@/componentes/repisa"
import { Portada, laminasDe } from "./carrusel"
import { useTienda } from "./estado"
import { Foto } from "./foto"
import { ICONO_RAZON, iconoDe } from "./iconos"
import { Enlace } from "./marco"
import { Tarjeta, TarjetaGrande } from "./tarjeta"
import { ahora, agotado, dinero, enOferta, enlaceWa, estadoHorario, gruposHorario, mapaDe, sobre } from "./util"

const VerTodo = ({ children, ...p }: React.ComponentProps<typeof Enlace>) => (
  <Enlace {...p} className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 text-[17px] text-enlace max-md:hidden">
    <span className="group-hover:underline group-hover:underline-offset-4">{children}</span>
    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
  </Enlace>
)

export function Inicio({ tecnica }: { tecnica: boolean }) {
  const { sitio, productos } = useTienda()
  const laminas = useMemo(() => laminasDe(sitio, productos), [sitio, productos])
  const destacados = productos.filter((p) => p.destacado && !agotado(p))
  const ofertas = productos.filter((p) => enOferta(p) && !agotado(p))
  const cats = sitio.menu.filter((c) => c.items.length)
  const extras = cats.filter((c) => c.extras)

  return (
    <>
      <Portada laminas={laminas} />
      {tecnica ? <CategoriasIcono /> : <CategoriasFoto />}

      {destacados.length > 0 && (
        <Repisa titulo="Lo nuevo." resto="Mira lo que acaba de llegar." accion={<VerTodo a={{ v: "todo" }}>Ver todo</VerTodo>} className="bg-placa">
          {destacados.slice(0, 12).map((p) => (tecnica ? <Tarjeta key={p.id} p={p} tecnica className="placa-clara w-[min(66vw,264px)]" /> : <TarjetaGrande key={p.id} p={p} />))}
        </Repisa>
      )}

      {tecnica && <ArmaResumen />}

      {cats.length > 2 && <Mosaico tecnica={tecnica} />}

      {ofertas.length > 0 && (
        <Repisa titulo="Ofertas." resto="Precios que bajaron." accion={<VerTodo a={{ v: "ofertas" }}>Ver las {ofertas.length} ofertas</VerTodo>}>
          {ofertas.map((p) => (
            <Tarjeta key={p.id} p={p} tecnica={tecnica} className="w-[min(66vw,264px)]" />
          ))}
        </Repisa>
      )}

      {extras.map((c) => (
        <Repisa key={c.id} titulo={`${c.nombre}.`} resto={c.nota} accion={<VerTodo a={{ v: "categoria", id: c.id }}>Ver {c.nombre.toLowerCase()}</VerTodo>}>
          {c.items.map((p) => (
            <Tarjeta key={p.id} p={{ ...p, cat: c.id }} tecnica={tecnica} className="w-[min(66vw,264px)]" />
          ))}
        </Repisa>
      ))}

      <Razones />
      <Visita />
    </>
  )
}

/** Fila de categorías con su foto, para tiendas con pocas líneas de producto. */
function CategoriasFoto() {
  const { sitio } = useTienda()
  const cats = sitio.menu.filter((c) => c.items.length)
  if (cats.length < 2) return null
  return (
    <nav aria-label="Explorar" className="repisa flex snap-x gap-3 overflow-x-auto py-9 md:justify-center md:gap-7 md:py-12">
      {cats.map((c) => (
        <Enlace key={c.id} a={{ v: "categoria", id: c.id }} className="group w-[108px] text-center md:w-32">
          <span className="block overflow-hidden rounded-[26px] bg-placa">
            <FotoCategoria id={c.foto || c.items.find((p) => p.foto)?.foto} nombre={c.nombre} />
          </span>
          <span className="mt-2.5 block text-[14px] font-semibold tracking-[-0.01em]">{c.nombre}</span>
        </Enlace>
      ))}
    </nav>
  )
}

/** Mientras una categoría no tiene fotos, se ve su icono. */
function FotoCategoria({ id, nombre }: { id?: string; nombre: string }) {
  if (id) return <Foto id={id} alt="" widths={[160, 256, 384]} sizes="128px" className="funde aspect-square w-full transition-transform duration-500 group-hover:scale-105" />
  const I = iconoDe(nombre)
  return (
    <span className="grid aspect-square w-full place-items-center">
      <I className="size-9" strokeWidth={1.3} />
    </span>
  )
}

/** Fila de categorías con iconos, para catálogos con muchas líneas. */
function CategoriasIcono() {
  const { sitio } = useTienda()
  const cats = sitio.menu.filter((c) => c.items.length)
  return (
    <nav aria-label="Explorar" className="repisa flex snap-x gap-3 overflow-x-auto py-7 md:py-9">
      {cats.map((c) => {
        const I = iconoDe(c.nombre)
        return (
          <Enlace key={c.id} a={{ v: "categoria", id: c.id }} className="flex h-28 w-[124px] flex-col justify-between rounded-3xl bg-placa p-4 text-left transition hover:bg-tarjeta">
            <I className="size-6" strokeWidth={1.5} />
            <span className="text-[14px] leading-tight font-medium text-balance">{c.nombre}</span>
          </Enlace>
        )
      })}
    </nav>
  )
}

/** Dos o cuatro categorías a lo grande, con su foto. */
function Mosaico({ tecnica }: { tecnica: boolean }) {
  const { sitio } = useTienda()
  const cats = sitio.menu.filter((c) => c.items.length && c.foto && !c.extras)
  const elegidas = cats.slice(0, cats.length >= 4 ? 4 : 2)
  if (elegidas.length < 2) return null
  return (
    <section aria-label="Explora por categoría" className="contenido grid gap-4 py-10 md:grid-cols-2 md:gap-5 md:py-14">
      {elegidas.map((c) => {
        const desde = Math.min(...c.items.map((p) => p.precio))
        const estilo = c.fondo ? { background: c.fondo, color: sobre(c.fondo), "--suave": "color-mix(in srgb, currentColor 72%, transparent)" } : undefined
        return (
          <Enlace key={c.id} a={{ v: "categoria", id: c.id }} style={estilo as React.CSSProperties} className="group relative flex h-[420px] flex-col overflow-hidden rounded-[28px] bg-placa text-left md:h-[500px]">
            <span className="relative z-10 block px-7 pt-7 md:px-9 md:pt-9">
              <span className="t-titulo block">{c.nombre}</span>
              {c.nota && <span className="mt-1.5 block max-w-xs text-[17px] leading-snug text-suave">{c.nota}</span>}
              <span className="mt-2 block text-[15px] text-suave">Desde {dinero(desde)}</span>
            </span>
            <Foto id={c.foto} alt="" ratio={1.5} widths={[480, 800, 1200]} sizes="(min-width: 768px) 580px, 92vw" className={cn("absolute inset-x-0 bottom-0 lamina h-[66%] w-full transition-transform duration-700 group-hover:scale-[1.02]", !tecnica && !c.fondo && "funde")} />
          </Enlace>
        )
      })}
    </section>
  )
}

function Razones() {
  const { sitio } = useTienda()
  if (!sitio.razones?.length) return null
  return (
    <Repisa enfocable titulo={`Por qué ${sitio.nombre}.`} resto="Compra tranquilo." className="bg-placa">
      {sitio.razones.map((r) => {
        const I = ICONO_RAZON[r.icono] ?? Store
        return (
          <article key={r.titulo} className="flex w-[min(76vw,280px)] flex-col rounded-[28px] bg-tarjeta p-7">
            <I className="size-8 text-enlace" strokeWidth={1.4} />
            <h3 className="t-sub mt-5">{r.titulo}</h3>
            <p className="mt-2 text-[15px] leading-snug text-suave">{r.texto}</p>
          </article>
        )
      })}
    </Repisa>
  )
}

function Visita() {
  const { sitio, origen, avisar } = useTienda()
  const estado = estadoHorario(sitio.horario)
  const hoy = ahora().dia
  const mapa = mapaDe(sitio)
  if (!sitio.direccion && !sitio.whatsapp && origen.tipo !== "demo") return null
  const boton = "inline-flex h-11 items-center gap-2 rounded-full px-5 text-[16px] font-medium transition"
  return (
    <section className="contenido grid gap-10 py-14 md:grid-cols-2 md:py-20">
      <div>
        <h2 className="t-titulo">
          Visítanos. <span className="text-suave">O escríbenos.</span>
        </h2>
        {sitio.direccion && (
          <p className="mt-5 text-[19px] leading-snug">
            {sitio.direccion}
            {sitio.referencia && <span className="mt-1 block text-[15px] text-suave">{sitio.referencia}</span>}
          </p>
        )}
        {estado && (
          <p className="mt-4 flex items-center gap-2.5 text-[15px]">
            <span className={cn("size-2.5 rounded-full", estado.abierto ? "bg-[#30b158]" : "bg-[#d79a2b]")} />
            {estado.texto}
          </p>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          {sitio.whatsapp ? (
            <a href={enlaceWa(sitio.whatsapp, `Hola, vengo de la página de ${sitio.nombre}. Quiero hacer una consulta.`)} target="_blank" rel="noopener" className={cn(boton, "bg-boton text-sobre hover:opacity-90")}>
              <MessageCircle className="size-4" />
              Preguntar por WhatsApp
            </a>
          ) : (
            <button type="button" onClick={() => avisar("En tu tienda, este botón abre tu WhatsApp")} className={cn(boton, "bg-boton text-sobre hover:opacity-90")}>
              <MessageCircle className="size-4" />
              Preguntar por WhatsApp
            </button>
          )}
          {mapa && (
            <a href={mapa} target="_blank" rel="noopener" className={cn(boton, "bg-placa hover:bg-linea/60")}>
              <MapPin className="size-4" />
              Cómo llegar
            </a>
          )}
        </div>
      </div>
      <dl className="grid content-start self-center text-[17px]">
        {gruposHorario(sitio.horario).map((g) => {
          const es = hoy >= g.ini && hoy <= g.fin
          return (
            <div key={g.ini} className={cn("flex justify-between gap-6 border-b py-3.5 last:border-0", es && "font-semibold")}>
              <dt>{g.dias}</dt>
              <dd className="tabular-nums">{g.horas}</dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

