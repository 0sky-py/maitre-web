import { useRef, useState, type CSSProperties, type ReactNode } from "react"

import { VentanaPago, type Acabado } from "@/componentes/pago"
import { Repisa } from "@/componentes/repisa"
import { Button } from "@/components/ui/button"
import { MARCA } from "@/lib/marca"
import { waHref } from "@/lib/whatsapp"
import { cn } from "@/lib/utils"
import { tramo, useEscena } from "./motor"

const pedirMax = (como: string) => waHref(`Hola, me interesa el plan Max: una página de lanzamiento como la de ${como}. Mi producto es: `) ?? "../#contacto"

/** Franja de arriba: deja claro que es un ejemplo. */
export function Franja({ nombre, que }: { nombre: string; que: string }) {
  const b = "inline-flex min-h-9 shrink-0 items-center rounded-full px-3.5 font-medium transition"
  return (
    <aside aria-label="Sobre esta página" className="barra-max">
      <p className="mr-auto min-w-0">
        {nombre} no existe.<span className="max-md:hidden"> Es {que} que inventamos para mostrarte el plan Max.</span>
      </p>
      <a href="../#max" className={`${b} bg-white/12 hover:bg-white/20 max-sm:hidden`}>
        Volver
      </a>
      <a href={pedirMax(nombre)} target="_blank" rel="noopener" className={`${b} bg-white text-black hover:bg-white/90`}>
        Quiero una así
      </a>
    </aside>
  )
}

/** Barra del producto: se queda arriba mientras bajas. */
export function Producto({ nombre, precio, enlaces }: { nombre: string; precio: string; enlaces: [string, string][] }) {
  return (
    <nav aria-label={nombre} className="sticky top-0 z-30 bg-background/75 backdrop-blur-xl backdrop-saturate-150">
      <div className="contenido flex h-[52px] items-center gap-6 text-[14px]">
        <a href="#inicio" className="mr-auto text-[17px] tracking-[-0.02em]" style={{ fontFamily: "var(--letra)", fontWeight: 600 }}>
          {nombre}
        </a>
        {enlaces.map(([t, h]) => (
          <a key={h} href={h} className="text-foreground/75 transition-colors hover:text-foreground max-md:hidden">
            {t}
          </a>
        ))}
        <span className="text-foreground/75 max-sm:hidden">{precio}</span>
        <Button size="sm" asChild>
          <a href="#comprar">Comprar</a>
        </Button>
      </div>
    </nav>
  )
}

/** Un texto grande que se enciende palabra por palabra mientras bajas. */
export function Frase({ children, className }: { children: string; className?: string }) {
  const sec = useRef<HTMLElement>(null)
  const p = useRef<HTMLParagraphElement>(null)
  const palabras = children.split(" ")
  useEscena(sec, (v) => p.current?.style.setProperty("--p", tramo(v, 0, 0.86).toFixed(4)))
  return (
    <section ref={sec} className={cn("relative h-[230lvh] motion-reduce:h-auto motion-reduce:py-28", className)}>
      <div className="sticky top-0 grid h-lvh place-items-center motion-reduce:static motion-reduce:h-auto">
        <p ref={p} className="frase contenido max-w-[1080px] text-balance" style={{ "--n": palabras.length + 1, fontFamily: "var(--letra)", fontWeight: "var(--peso)", letterSpacing: "var(--junta)", fontSize: "clamp(1.9rem, 1.1rem + 3.3vw, 4.2rem)", lineHeight: 1.1 } as CSSProperties}>
          {palabras.map((w, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}

export type Foto = { src: string; titulo: string; texto: string; ancha?: boolean }

/** Acercamientos: fotos grandes que se deslizan con el dedo. */
export function Acercamientos({ titulo, resto, fotos, carpeta, fondo }: { titulo: string; resto: string; fotos: Foto[]; carpeta: string; fondo: string }) {
  return (
    <Repisa titulo={titulo} resto={resto} enfocable className="py-20 md:py-28">
      {fotos.map((f) => (
        <figure key={f.src} className={cn("w-[82vw]", f.ancha ? "sm:w-[720px] lg:w-[820px]" : "sm:w-[400px] lg:w-[440px]")}>
          <img src={`../max/${carpeta}/${f.src}.webp`} alt="" loading="lazy" decoding="async" className="h-[440px] w-full rounded-[28px] object-cover md:h-[560px]" style={{ background: fondo }} />
          <figcaption className="mt-5 max-w-[26rem] pr-4 text-[17px] leading-snug text-pretty text-suave">
            <strong className="font-semibold text-texto">{f.titulo}</strong> {f.texto}
          </figcaption>
        </figure>
      ))}
    </Repisa>
  )
}

/** Ficha técnica en dos columnas. */
export function Ficha({ titulo, datos, nota }: { titulo: string; datos: [string, string][]; nota: string }) {
  return (
    <section id="ficha" className="contenido -scroll-mt-5 py-20 md:py-28">
      <h2 className="t-titulo">{titulo}</h2>
      <dl className="mt-8 grid gap-x-14 md:mt-10 md:grid-cols-2">
        {datos.map(([q, v]) => (
          <div key={q} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-5 border-t py-4 text-[16px] leading-snug">
            <dt className="text-suave">{q}</dt>
            <dd className="text-pretty">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-[14px] text-suave">{nota}</p>
    </section>
  )
}

/** Botón de compra de los ejemplos: abre un pago con tarjeta de muestra. */
export function BotonComprar({ children, ...pago }: { children: ReactNode; articulo: string; detalle: string; precio: number; acabado?: Acabado; tono?: "claro" | "oscuro" }) {
  const [abierta, setAbierta] = useState(false)
  return (
    <div>
      <Button size="lg" onClick={() => setAbierta(true)}>
        {children}
      </Button>
      <p className="mt-4 max-w-sm text-[14px] leading-snug text-pretty text-suave">Es una muestra: puedes probar el pago, no se cobra nada.</p>
      <VentanaPago
        {...pago}
        abierta={abierta}
        cerrar={() => setAbierta(false)}
        final={
          <Button asChild className="mt-1 h-11 px-6">
            <a href={waHref(`Hola, me interesa una página como la de ${pago.articulo}, con pagos con tarjeta. Mi producto es: `) ?? "../#contacto"} target="_blank" rel="noopener">
              Quiero una así
            </a>
          </Button>
        }
      />
    </div>
  )
}

/** Cierre: de aquí se pasa a pedir una página así. */
export function Llamado({ nombre, otra }: { nombre: string; otra: { nombre: string; href: string } }) {
  return (
    <section className="dark bg-black py-24 text-center text-foreground md:py-36">
      <div className="contenido flex flex-col items-center">
        <h2 className="max-titulo max-w-4xl">Así se vería tu próximo lanzamiento.</h2>
        <p className="max-texto">Con el plan Max grabamos o modelamos tu producto y le hacemos una página como esta.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button size="lg" asChild>
            <a href={pedirMax(nombre)} target="_blank" rel="noopener">
              Cotizar la mía
            </a>
          </Button>
          <Button size="lg" variant="secondary" asChild>
            <a href={otra.href}>Ver {otra.nombre}</a>
          </Button>
        </div>
      </div>
    </section>
  )
}

export function PieMax({ children }: { children: ReactNode }) {
  return (
    <footer className="border-t text-[13px] leading-relaxed text-suave">
      <div className="contenido flex flex-col gap-2 py-7 md:flex-row md:justify-between md:gap-10">
        <p className="max-w-3xl">{children}</p>
        <p className="shrink-0">
          Página hecha con{" "}
          <a href="../" className="underline underline-offset-4 hover:text-texto">
            {MARCA}
          </a>
        </p>
      </div>
    </footer>
  )
}
