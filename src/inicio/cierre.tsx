import { useId, useState } from "react"
import { ChevronDown } from "lucide-react"

import { Logo } from "@/componentes/logo"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { WaButton } from "@/components/wa-button"
import { pasos, preguntas } from "@/data"
import { MARCA } from "@/lib/marca"

export function Pasos() {
  return (
    <section className="bg-placa py-16 md:py-28">
      <div className="contenido">
        <h2 className="t-titulo">
          De tu idea a tu dominio. <span className="text-suave">En tres pasos.</span>
        </h2>
        <ol className="mt-10 grid gap-10 md:mt-14 md:grid-cols-3 md:gap-8">
          {pasos.map((p, i) => (
            <li key={p.titulo} className="max-w-sm">
              <span className="text-[56px] leading-none font-semibold tracking-[-0.05em] text-jade md:text-[72px]" aria-hidden="true">
                {i + 1}
              </span>
              <p className="mt-4 text-[19px] leading-snug text-pretty text-suave md:text-[21px]">
                <b className="font-semibold text-texto">{p.titulo}</b> {p.texto}
              </p>
            </li>
          ))}
        </ol>
        <Button size="lg" asChild className="mt-10 md:mt-14">
          <a href="armar/">Empezar ahora</a>
        </Button>
      </div>
    </section>
  )
}

export function Preguntas() {
  return (
    <section id="preguntas" className="contenido grid gap-8 py-16 md:py-28 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-16">
      <h2 className="t-titulo text-balance lg:sticky lg:top-24 lg:self-start">Preguntas frecuentes.</h2>
      <Accordion type="single" collapsible className="border-t">
        {preguntas.map((x) => (
          <AccordionItem key={x.p} value={x.p} className="last:border-b">
            <AccordionTrigger className="py-5 text-[17px] leading-snug hover:text-jade hover:no-underline md:text-[19px] [&>svg]:size-5">{x.p}</AccordionTrigger>
            <AccordionContent className="max-w-2xl pb-6 text-[17px] leading-relaxed text-pretty text-suave">{x.r}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}

const NEGOCIOS = ["una tienda de ropa", "una tienda de celulares", "una tienda de computadoras", "un restaurante", "una ferretería", "un taller", "un salón de belleza", "otro negocio"]
const QUIERO = ["una tienda en línea", "un catálogo", "un menú con código QR", "una página para que me encuentren", "algo a la medida"]

/** Una frase para completar en lugar de un formulario: es el mensaje que se envía por WhatsApp. */
export function Contacto() {
  const id = useId()
  const [nombre, setNombre] = useState("")
  const [negocio, setNegocio] = useState(NEGOCIOS[0])
  const [quiero, setQuiero] = useState(QUIERO[0])
  const hueco = "border-0 border-b-2 border-foreground/35 bg-transparent font-semibold text-foreground outline-none transition-colors hover:border-foreground focus:border-jade"
  const mensaje = `Hola${nombre.trim() ? `, soy ${nombre.trim()}` : ""}. Tengo ${negocio} y quiero ${quiero}.`
  return (
    <section id="contacto" className="dark bg-background py-20 text-foreground md:py-32">
      <div className="contenido">
        <h2 className="t-portada max-w-[14ch] text-balance">Cuéntanos qué vendes.</h2>
        <form className="mt-10 max-w-4xl md:mt-14" onSubmit={(e) => e.preventDefault()}>
          <div className="text-[23px] leading-[1.95] tracking-[-0.02em] text-muted-foreground md:text-[32px]">
            Hola, soy{" "}
            <label htmlFor={`${id}n`} className="sr-only">
              Tu nombre
            </label>
            <input id={`${id}n`} value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={40} autoComplete="name" placeholder="tu nombre" className={`${hueco} h-[1.45em] w-[8.5em] p-0 leading-[1.45] placeholder:font-normal placeholder:text-foreground/40`} />
            . Tengo{" "}
            <Opciones id={`${id}g`} nombre="Tu negocio" lista={NEGOCIOS} valor={negocio} poner={setNegocio} clase={hueco} /> y quiero{" "}
            <Opciones id={`${id}q`} nombre="Lo que quieres" lista={QUIERO} valor={quiero} poner={setQuiero} clase={hueco} />.
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <WaButton size="lg" message={mensaje}>
              Enviar por WhatsApp
            </WaButton>
            <Button size="lg" variant="secondary" asChild>
              <a href="armar/">Prefiero armarla yo</a>
            </Button>
          </div>
        </form>
      </div>
    </section>
  )
}

function Opciones({ id, nombre, lista, valor, poner, clase }: { id: string; nombre: string; lista: string[]; valor: string; poner: (v: string) => void; clase: string }) {
  return (
    <span className="relative inline-block max-w-full leading-[1.45]">
      <label htmlFor={id} className="sr-only">
        {nombre}
      </label>
      {/* El texto invisible le da al selector el ancho exacto de lo elegido. */}
      <span aria-hidden="true" className="invisible inline-block max-w-full pr-[1.1em] font-semibold">
        {valor}
      </span>
      <select id={id} value={valor} onChange={(e) => poner(e.target.value)} className={`${clase} absolute inset-0 size-full cursor-pointer appearance-none truncate p-0 leading-[1.45] pr-[1em]`}>
        {lista.map((x) => (
          <option key={x} className="bg-[#1d1d1f] text-[17px] text-white">
            {x}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-[0.42em] right-0 size-[0.75em] text-jade" strokeWidth={2.6} />
    </span>
  )
}

export function Pie() {
  const a = "inline-block py-1 text-suave transition-colors hover:text-texto"
  return (
    <footer className="bg-placa pt-14 pb-10 text-[14px] leading-relaxed">
      <div className="contenido grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
        <div className="max-md:col-span-2">
          <Logo />
          <p className="mt-3 max-w-xs text-suave">Tiendas en línea y páginas web para negocios en Guatemala.</p>
        </div>
        <nav aria-label="Plantillas" className="grid content-start">
          <p className="mb-1 font-semibold">Plantillas</p>
          <a className={a} href="demos/lino.html">Lino, ropa</a>
          <a className={a} href="demos/lona.html">Lona, tenis y gorras</a>
          <a className={a} href="demos/seda.html">Seda, vestidos y trajes</a>
          <a className={a} href="demos/titanio.html">Titanio, productos Apple</a>
          <a className={a} href="demos/silicio.html">Silicio, computadoras</a>
          <a className={a} href="demos/chispa.html">Chispa, comida rápida</a>
          <a className={a} href="demos/ceniza.html">Ceniza, restaurantes</a>
          <a className={a} href="demos/bruma.html">Bruma, cafeterías</a>
        </nav>
        <nav aria-label="Servicio" className="grid content-start">
          <p className="mb-1 font-semibold">Servicio</p>
          <a className={a} href="armar/">Armar mi página</a>
          <a className={a} href="cuenta/">Entrar a mi cuenta</a>
          <a className={a} href="#precios">Precios</a>
          <a className={a} href="#pagos">Pagos con tarjeta</a>
          <a className={a} href="#preguntas">Preguntas frecuentes</a>
        </nav>
        <nav aria-label="Legal" className="grid content-start">
          <p className="mb-1 font-semibold">Contacto</p>
          <a className={a} href="#contacto">Escribir por WhatsApp</a>
          <a className={a} href="legal/#privacidad">Aviso de privacidad</a>
          <a className={a} href="legal/#terminos">Términos</a>
        </nav>
      </div>
      <div className="contenido mt-12">
        <div className="grid gap-2.5 border-t pt-6 text-[12px] leading-[1.5] text-suave">
          <p>Precios en quetzales. El pago para empezar cubre el diseño y la puesta en línea; los planes Firma y Max se cotizan según el proyecto.</p>
          <p>
            Los negocios de los ejemplos son ficticios, igual que sus precios. Fotos de Unsplash y Pexels. Apple, iPhone, Mac, iPad, Apple Watch, AirPods, GeForce, Ryzen, Core, Jordan, Nike, New Balance y las demás marcas son de sus dueños; {MARCA} no está afiliada a ellas ni vende sus productos.
          </p>
          <p>© 2026 {MARCA}</p>
        </div>
      </div>
    </footer>
  )
}
