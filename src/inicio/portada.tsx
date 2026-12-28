import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { Pause, Play } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { planes, plantillas, quetzales } from "@/data"
import { cn } from "@/lib/utils"
import { alVer } from "@/lib/ver"
import { Laptop, Telefono } from "@/componentes/equipos"
import { techo, vista } from "./vistas"

const ESCENAS = [
  { id: "titanio", corto: "Apple", largo: "Productos Apple" },
  { id: "seda", corto: "Ropa", largo: "Ropa" },
  { id: "silicio", corto: "PC", largo: "Componentes de PC" },
  { id: "ceniza", corto: "Restaurante", largo: "Restaurante" },
] as const

const reducido = () => matchMedia("(prefers-reduced-motion: reduce)").matches

export function Portada() {
  const [activa, setActiva] = useState<string>(ESCENAS[0].id)
  const [corre, setCorre] = useState(() => !reducido())
  return (
    <section id="inicio" className="dark relative -mt-14 overflow-hidden bg-background pt-28 text-foreground md:pt-34">
      <div className="contenido text-center">
        <h1 className="mx-auto max-w-[15ch] text-[clamp(2.85rem,1.6rem+5.2vw,6rem)] leading-[1] font-semibold tracking-[-0.045em] text-balance md:max-w-[17ch]">
          Una página a la altura de lo que vendes.
        </h1>
        <p className="mx-auto mt-6 max-w-[38rem] text-[19px] leading-snug text-pretty text-muted-foreground md:mt-7 md:text-[23px]">
          Tiendas en línea y páginas web para negocios en Guatemala, con bolsa de compras, pedidos por WhatsApp y tu propio dominio.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" asChild>
            <a href="armar/">Armar mi página</a>
          </Button>
          <Button size="lg" variant="secondary" asChild>
            <a href="#plantillas">Ver plantillas</a>
          </Button>
        </div>
        <p className="mt-5 text-[15px] text-balance text-muted-foreground">
          Probarla es gratis. Publicarla, desde {quetzales(planes[0].instalacion)} y {quetzales(planes[0].mes)} al mes.
        </p>
      </div>

      <Tabs value={activa} onValueChange={setActiva} className="mt-12 gap-0 md:mt-16">
        <TabsList aria-label="Ejemplos por tipo de negocio" className="mx-auto h-11 rounded-full bg-white/12 p-1">
          {ESCENAS.map((e) => (
            <TabsTrigger
              key={e.id}
              value={e.id}
              className="h-full rounded-full border-0 px-3.5 text-[14px] shadow-none data-[state=active]:bg-white data-[state=active]:text-black dark:text-white dark:data-[state=active]:bg-white dark:data-[state=active]:text-black sm:px-5 sm:text-[15px]"
            >
              <span className="sm:hidden">{e.corto}</span>
              <span className="max-sm:hidden">{e.largo}</span>
            </TabsTrigger>
          ))}
        </TabsList>
        {ESCENAS.map((e) => (
          <TabsContent key={e.id} value={e.id}>
            <Escena id={e.id} corre={corre} primera={e.id === ESCENAS[0].id} />
          </TabsContent>
        ))}
      </Tabs>

      <Leyenda id={activa} corre={corre} alternar={() => setCorre((c) => !c)} />
    </section>
  )
}

function Leyenda({ id, corre, alternar }: { id: string; corre: boolean; alternar: () => void }) {
  const p = plantillas.find((x) => x.id === id)!
  return (
    <div className="contenido relative flex flex-wrap items-center justify-center gap-x-4 gap-y-3 pt-10 pb-14 text-center text-[15px] md:pt-16 md:pb-20 md:text-[17px]">
      <p className="text-foreground/80">
        <span className="font-semibold text-foreground">{p.nombre}.</span> {p.para}.
      </p>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="secondary" asChild>
          <a href={`demos/${id}.html`}>Abrir el demo</a>
        </Button>
        <button
          type="button"
          onClick={alternar}
          aria-label={corre ? "Pausar el recorrido del teléfono" : "Reanudar el recorrido del teléfono"}
          className="grid size-8 place-items-center rounded-full bg-foreground/12 transition-colors hover:bg-foreground/20"
        >
          {corre ? <Pause className="size-3.5 fill-current" /> : <Play className="size-3.5 fill-current" />}
        </button>
      </div>
    </div>
  )
}

/** La laptop y el teléfono sobre un piso de obsidiana pulida: cada uno con su reflejo. */
function Escena({ id, corre, primera }: { id: string; corre: boolean; primera: boolean }) {
  const tira = useRef<HTMLImageElement>(null)
  const espejo = useRef<HTMLImageElement>(null)
  useRecorrido([tira, espejo], corre)
  const t = techo(`cel-${id}`)
  const demora = primera ? 0.35 : 0.05
  return (
    <div className="relative mx-auto mt-10 w-[min(66vw,290px)] md:mt-12 md:w-[min(86vw,1060px)]">
      <Posado className="max-md:hidden" alto="42%">
        {() => (
          <Laptop>
            <Encendido demora={demora}>
              <img src={vista(`pc-${id}`)} alt="" width={1800} height={1125} className="absolute inset-0 size-full object-cover" decoding="async" />
            </Encendido>
          </Laptop>
        )}
      </Posado>
      <Posado className="md:absolute md:right-[1.5%] md:-bottom-[4%] md:w-[20.5%] md:drop-shadow-[-18px_10px_30px_rgba(0,0,0,0.55)]" alto="30%">
        {(copia) => (
          <Telefono techo={t}>
            <Encendido demora={demora + 0.25}>
              <img ref={copia ? espejo : tira} src={vista(`cel-${id}`)} alt="" className="block w-full will-change-transform" decoding="async" />
            </Encendido>
          </Telefono>
        )}
      </Posado>
    </div>
  )
}

/** Pone un objeto sobre el piso y dibuja su reflejo, que se desvanece hacia abajo. */
function Posado({ children, className, alto }: { children: (copia: boolean) => ReactNode; className?: string; alto: string }) {
  return (
    <div className={cn("relative", className)} aria-hidden="true">
      {children(false)}
      <div className="pointer-events-none absolute inset-x-0 top-full overflow-hidden [mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.24),transparent_82%)]" style={{ height: alto }}>
        <div className="-scale-y-100 blur-[1.5px]">{children(true)}</div>
      </div>
    </div>
  )
}

function Encendido({ children, demora }: { children: ReactNode; demora: number }) {
  return (
    <>
      <div className="absolute inset-0 motion-safe:animate-[enciende_0.95s_ease-out_both]" style={{ animationDelay: `${demora}s` }}>
        {children}
      </div>
      <span
        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent motion-safe:animate-[brillo_1.25s_ease-in-out_both] motion-reduce:hidden"
        style={{ animationDelay: `${demora}s` }}
      />
    </>
  )
}

// La página baja sola y de corrido, y al final vuelve arriba.
// El reflejo recibe la misma animación. Se detiene si no está a la vista.
function useRecorrido(refs: RefObject<HTMLImageElement | null>[], corre: boolean) {
  const anims = useRef<Animation[]>([])
  const ve = useRef(false)
  const quiere = useRef(corre)
  quiere.current = corre

  const aplicar = () => anims.current.forEach((a) => (quiere.current && ve.current ? a.play() : a.pause()))

  useEffect(() => {
    let vivo = true
    const imgs = refs.map((r) => r.current).filter((x): x is HTMLImageElement => !!x)
    if (!imgs.length) return
    const deja = alVer(imgs[0], (seVe) => {
      ve.current = seVe
      aplicar()
    })
    Promise.all(imgs.map((i) => i.decode().catch(() => undefined))).then(() => {
      if (!vivo) return
      anims.current = imgs.map(recorrer).filter((a): a is Animation => !!a)
      aplicar()
    })
    return () => {
      vivo = false
      deja()
      anims.current.forEach((a) => a.cancel())
      anims.current = []
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(aplicar, [corre])
}

/** Baja sin detenerse: frena un poco en cada sección, para que se alcance a ver, y vuelve a tomar velocidad. */
function recorrer(el: HTMLImageElement): Animation | null {
  const alto = el.offsetHeight
  const marco = el.parentElement!.clientHeight
  const total = alto - marco
  if (total < 40) return null
  const secciones = Math.max(2, Math.round(total / (marco * 0.85)))
  const [espera, baja, abajo, sube] = [900, secciones * 2300, 700, 2400]
  const dura = espera + baja + abajo + sube
  const pone = (y: number, t: number) => ({ transform: `translateY(${((-y * total) / alto) * 100}%)`, offset: t / dura })
  const suave = (x: number) => x * x * x * (x * (x * 6 - 15) + 10)

  // Se suma la velocidad en muchos puntos: así la curva no tiene quiebres y el navegador la recorre a toda su tasa.
  const n = secciones * 24
  const vel = (u: number) => suave(Math.min(1, u / 0.06)) * suave(Math.min(1, (1 - u) / 0.06)) * (1 - 0.72 * Math.cos(2 * Math.PI * secciones * u))
  const suma = [0]
  for (let i = 1; i <= n; i++) suma.push(suma[i - 1] + vel((i - 0.5) / n))
  const cuadros = [pone(0, 0), ...suma.map((s, i) => pone(s / suma[n], espera + (baja * i) / n))]
  for (let i = 0; i <= 40; i++) cuadros.push(pone(1 - suave(i / 40), espera + baja + abajo + (sube * i) / 40))
  return el.animate(cuadros, { duration: dura, iterations: Infinity })
}
