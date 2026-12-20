import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { Check, Image as ImageIcon, ExternalLink, Lock, Pause, PenTool, Play, ShieldCheck, Smartphone, Sparkles, Store } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BlurFade } from "@/components/magicui/blur-fade"
import { Iphone } from "@/components/magicui/iphone"
import { TextAnimate } from "@/components/magicui/text-animate"
import { Photo } from "@/components/photo"
import { QR } from "@/components/qr"
import { WaButton } from "@/components/wa-button"
import { demos, type Demo } from "@/data"
import { cn, glass } from "@/lib/utils"

const demoUrl = (id: string) => new URL(`demos/${id}.html`, window.location.href).href

export function Hero() {
  return (
    <section id="inicio" className="px-4 pt-14 pb-16 sm:px-6 md:pt-20 lg:pb-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
        <div className="text-center lg:text-left">
          <Badge variant="outline" className={cn("rounded-full px-3 py-1 text-sm font-normal max-[359px]:text-xs", glass)}>
            <span className="size-2 rounded-full bg-brass" />
            Páginas web para restaurantes en Guatemala
          </Badge>
          <TextAnimate
            as="h1"
            by="word"
            animation="blurInUp"
            startOnView={false}
            once
            duration={0.7}
            className="mx-auto mt-6 max-w-3xl font-serif text-4xl font-medium tracking-[-0.01em] text-balance sm:text-5xl md:text-6xl lg:mx-0"
          >
            Páginas web profesionales para su restaurante
          </TextAnimate>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-pretty text-muted-foreground lg:mx-0">
            Diseñamos, publicamos y mantenemos la página de su restaurante, con menú digital, reservas y pedidos por WhatsApp.
            Hosting, dominio y soporte incluidos en una mensualidad.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <Button size="lg" asChild>
              <a href="#contacto">Solicitar propuesta</a>
            </Button>
            <Button size="lg" variant="outline" asChild className={glass}>
              <a href="#planes">Ver planes y precios</a>
            </Button>
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground lg:justify-start">
            <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" />Dominio y hosting incluidos</li>
            <li className="flex items-center gap-2"><Store className="size-4 text-primary" />Sin comisión por pedido</li>
            <li className="flex items-center gap-2"><Smartphone className="size-4 text-primary" />Hecha para el celular</li>
          </ul>
        </div>
        <HeroVisual />
      </div>
    </section>
  )
}

const heroDemo = demos[0]

const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Foto del local, un plato y el demo abierto en un iPhone: su restaurante, su comida y su página.
// El demo se recorre solo, como si alguien lo estuviera viendo; el botón lo pausa.
function HeroVisual() {
  const [playing, setPlaying] = useState(() => !prefersReducedMotion())
  return (
    <BlurFade delay={0.45} duration={0.7} offset={14} direction="up" className="mx-auto w-full max-w-[460px] lg:max-w-[540px]">
      <div className="relative aspect-[27/30]">
        <Photo
          id="1776763255189-3c8237aec808"
          alt="Salón de un restaurante con mesas de madera y sillas de cuero"
          ratio={0.9}
          widths={[360, 480, 720, 960]}
          sizes="(min-width: 1024px) 432px, 80vw"
          priority
          className="absolute top-0 right-0 h-[80%] w-[80%] rounded-3xl object-cover shadow-2xl shadow-primary/15"
        />
        <Photo
          id="1542365887-1149961dccc7"
          alt="Corte de carne a la parrilla sobre una tabla"
          ratio={1}
          widths={[160, 240, 400]}
          sizes="(min-width: 1024px) 194px, 36vw"
          priority
          className="absolute right-0 bottom-[3%] aspect-square w-[36%] rounded-2xl object-cover shadow-xl ring-4 ring-background"
        />
        <a
          href="#demos"
          aria-label={`Ver el demo de ${heroDemo.name} y los demás demos`}
          className="absolute bottom-0 left-0 w-[48%] rounded-[2.5rem] drop-shadow-[0_24px_36px_rgba(48,12,18,0.35)] lg:w-[44%]"
        >
          <PhoneDemo url={`${demoUrl(heroDemo.id)}#vista-foto`} playing={playing} />
        </a>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pausar el recorrido del demo" : "Ver el recorrido del demo"}
          className={cn(
            "absolute bottom-[3%] left-[calc(48%+12px)] grid size-10 place-items-center rounded-full border text-foreground shadow-md transition-colors hover:bg-background lg:left-[calc(44%+12px)]",
            glass
          )}
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
      </div>
    </BlurFade>
  )
}

// El demo se carga a 390 px de ancho, como en un celular real, y se escala para caber en la pantalla del iPhone.
// Mientras se ve en pantalla, baja por la página a tirones cortos, como alguien deslizando con el dedo,
// y al llegar al final vuelve arriba. Se detiene si la pestaña o el iPhone no están a la vista.
function PhoneDemo({ url, playing }: { url: string; playing: boolean }) {
  const screenRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [scale, setScale] = useState(0)

  useEffect(() => {
    const frame = frameRef.current
    if (!frame || !playing) return
    let raf = 0
    let timer = 0
    let visible = false
    let stopped = false
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0.25 })
    io.observe(frame)
    const win = () => {
      try {
        const w = frame.contentWindow
        if (!w || w.document.readyState !== "complete" || !w.location.pathname.includes("/demos/")) return null
        // Los demos usan scroll suave para sus anclas; aquí cada paso del recorrido se aplica directo.
        w.document.documentElement.style.scrollBehavior = "auto"
        return w
      } catch {
        return null
      }
    }
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
    const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    const wait = (ms: number, next: () => void) => { timer = window.setTimeout(next, ms) }
    const glide = (w: Window, to: number, ms: number, ease: (t: number) => number, done: () => void) => {
      const from = w.scrollY
      const t0 = performance.now()
      const step = (now: number) => {
        if (stopped) return
        const t = Math.min(1, (now - t0) / ms)
        w.scrollTo(0, from + (to - from) * ease(t))
        if (t < 1) raf = requestAnimationFrame(step)
        else done()
      }
      raf = requestAnimationFrame(step)
    }
    const tick = () => {
      if (stopped) return
      const w = win()
      if (!w || !visible || document.hidden) return wait(700, tick)
      const max = w.document.documentElement.scrollHeight - w.innerHeight
      if (w.scrollY >= max - 4) {
        return wait(1800, () => {
          const top = win()
          if (top) glide(top, 0, 1600, easeInOut, () => wait(2200, tick))
          else wait(700, tick)
        })
      }
      glide(w, Math.min(max, w.scrollY + w.innerHeight * 0.7), 800, easeOut, () => wait(1400, tick))
    }
    wait(2200, tick)
    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      io.disconnect()
    }
  }, [playing])

  useLayoutEffect(() => {
    const el = screenRef.current
    if (!el) return
    const update = () => setScale(el.clientWidth / 390)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <Iphone
      tone="dark"
      screenRef={screenRef}
      screen={
        <div inert className="flex flex-col bg-black" style={{ width: 390, height: 844, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
          <StatusBar />
          <iframe ref={frameRef} src={url} title={`Demo de ${heroDemo.name} en un celular`} width={390} height={790} loading="lazy" className="block border-0 bg-black" />
        </div>
      }
    />
  )
}

// Barra de estado del iPhone (hora, señal, wifi y batería), para que el demo empiece debajo de la isla, como en un celular real.
function StatusBar() {
  return (
    <div className="flex h-[54px] shrink-0 items-center justify-between px-9 text-[17px] font-semibold text-white" aria-hidden="true">
      <span>9:41</span>
      <span className="flex items-center gap-[7px]">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="white"><rect y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" width="3" height="12" rx="1" /></svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M1.5 4.5a9.5 9.5 0 0 1 13 0" /><path d="M4.2 7.3a5.6 5.6 0 0 1 7.6 0" /><circle cx="8" cy="10.2" r="1.3" fill="white" stroke="none" /></svg>
        <svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="22" height="12" rx="3.5" fill="none" stroke="white" strokeOpacity=".45" /><rect x="2.5" y="2.5" width="18" height="8" rx="2" fill="white" /><path d="M24.5 4.5v4c.9-.3 1.5-1.1 1.5-2s-.6-1.7-1.5-2z" fill="white" fillOpacity=".45" /></svg>
      </span>
    </div>
  )
}

type Media = "foto" | "ilustracion"
const MEDIA_KEY = "maitre-media"

function readMedia(): Media {
  try {
    return localStorage.getItem(MEDIA_KEY) === "ilustracion" ? "ilustracion" : "foto"
  } catch {
    return "foto"
  }
}

export function DemoShowcase() {
  const [active, setActive] = useState(demos[0].id)
  const [media, setMedia] = useState<Media>(readMedia)
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if ((e.data as { type?: string } | null)?.type === "maitre-photos-blocked") setBlocked(true)
    }
    window.addEventListener("message", onMsg)
    return () => window.removeEventListener("message", onMsg)
  }, [])

  const choose = (m: Media) => {
    setMedia(m)
    try {
      localStorage.setItem(MEDIA_KEY, m)
    } catch {
      /* sin almacenamiento: solo cambia en esta visita */
    }
  }

  return (
    <section id="demos" className="px-4 pb-20 sm:px-6 md:pb-28">
      <div className="mx-auto max-w-6xl">
        <Tabs value={active} onValueChange={setActive} className="gap-5">
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-muted-foreground">Vea cómo quedaría su restaurante. Los demos son restaurantes ficticios.</p>
            <TabsList className={cn("h-11 w-full max-w-xl border", glass)}>
              {demos.map((d) => (
                <TabsTrigger key={d.id} value={d.id} className="h-full">
                  {d.name}
                  {d.premium && <Sparkles className="text-brass" />}
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
              <span>Ver con</span>
              <div role="group" aria-label="Ver los demos con" className={cn("inline-flex rounded-lg border p-[3px]", glass)}>
                {([
                  ["foto", "Fotos reales", ImageIcon],
                  ["ilustracion", "Ilustración", PenTool],
                ] as const).map(([m, label, Icon]) => (
                  <Button
                    key={m}
                    type="button"
                    size="sm"
                    variant={media === m ? "secondary" : "ghost"}
                    aria-pressed={media === m}
                    onClick={() => choose(m)}
                    className={cn("h-8", media === m && "bg-background shadow-sm dark:bg-input/40")}
                  >
                    <Icon />
                    {label}
                  </Button>
                ))}
              </div>
            </div>
            {media === "foto" && blocked && (
              <p className="max-w-md text-xs text-muted-foreground">En esta vista previa las fotos de Pexels no cargan, así que se muestra la ilustración. En la página publicada se ven las fotos.</p>
            )}
          </div>
          {demos.map((d) => (
            <TabsContent key={d.id} value={d.id}>
              <DemoPanel demo={d} media={media} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  )
}

function DemoPanel({ demo, media }: { demo: Demo; media: Media }) {
  const url = demoUrl(demo.id)
  return (
    <div className="grid gap-5">
      <div className={cn("overflow-hidden rounded-2xl border shadow-2xl shadow-primary/10", glass)}>
        <div className="flex h-11 items-center gap-3 border-b px-4">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="size-3 rounded-full bg-[#ff5f57]" />
            <span className="size-3 rounded-full bg-[#febc2e]" />
            <span className="size-3 rounded-full bg-[#28c840]" />
          </div>
          <div className="mx-auto flex h-7 w-full max-w-xs items-center justify-center gap-1.5 rounded-md bg-muted/70 px-3 text-xs text-muted-foreground">
            <Lock className="size-3" />
            <span className="truncate">su-restaurante.com</span>
          </div>
          <a href={url} target="_blank" rel="noopener" className="text-muted-foreground hover:text-foreground" aria-label={`Abrir el demo de ${demo.name} en una pestaña nueva`}>
            <ExternalLink className="size-4" />
          </a>
        </div>
        <div className="relative">
          <iframe
            key={media}
            src={`${url}#vista-${media}`}
            title={`Vista previa del demo de ${demo.name}`}
            loading="lazy"
            className="pointer-events-none block h-[520px] w-full bg-black md:pointer-events-auto md:h-[620px]"
          />
          <div className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/75 to-transparent p-5 pt-20 md:hidden">
            <Button asChild size="lg" variant="secondary">
              <a href={url}>Abrir el demo completo</a>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_auto]">
        <Card className={cn("gap-5", glass)}>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-xl">{demo.title}</CardTitle>
              <Badge variant="secondary">{demo.kind}</Badge>
              {demo.premium && <Badge className="bg-brass text-black">Plan Firma</Badge>}
            </div>
            <CardDescription className="text-base">{demo.desc}</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-2.5 sm:grid-cols-3">
              {demo.points.map((p) => (
                <li key={p} className="flex gap-2 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  {p}
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter className="flex flex-wrap gap-3">
            <Button asChild>
              <a href={url} target="_blank" rel="noopener">
                Abrir el demo completo
                <ExternalLink />
              </a>
            </Button>
            <WaButton variant="outline" message={`Hola, me gustó el demo de ${demo.name} y quiero una página así para mi restaurante.`}>
              Quiero una así
            </WaButton>
          </CardFooter>
        </Card>
        <Card className={cn("hidden items-center justify-center gap-3 px-6 md:flex", glass)}>
          <div className="rounded-lg bg-white p-3 shadow-sm">
            <QR value={url} className="size-32" label={`Código QR del demo de ${demo.name}`} />
          </div>
          <p className="max-w-36 text-center text-sm text-muted-foreground">Escanéelo para verlo en su celular</p>
        </Card>
      </div>
    </div>
  )
}
