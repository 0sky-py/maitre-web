import { useEffect, useState, type ChangeEvent } from "react"
import { MessageCircle } from "lucide-react"
import { toast } from "sonner"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Logo } from "@/components/site-header"
import { WaButton } from "@/components/wa-button"
import { plans } from "@/data"
import { cn, glass } from "@/lib/utils"

type Form = { nombre: string; restaurante: string; plan: string; mensaje: string }
const empty: Form = { nombre: "", restaurante: "", plan: "Todavía no sé", mensaje: "" }

type Hot = { snapshot?: (fn: () => unknown) => void; ready?: (fn: (d: unknown) => void) => void; data?: unknown }
const hot = () => (window as unknown as { claude?: { hot?: Hot } }).claude?.hot

export function Contact() {
  const [form, setForm] = useState<Form>(empty)

  // Conserva lo escrito si la vista previa se recarga.
  useEffect(() => {
    const h = hot()
    const load = (d: unknown) => {
      const f = (d as { form?: Partial<Form> } | undefined)?.form
      if (f) setForm({ ...empty, ...f })
    }
    if (h?.ready) h.ready(load)
    else load(h?.data)
  }, [])
  useEffect(() => {
    hot()?.snapshot?.(() => ({ form }))
  }, [form])

  const set = (k: keyof Form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const message =
    `Hola, soy ${form.nombre.trim() || "(nombre)"}, de ${form.restaurante.trim() || "(restaurante)"}.` +
    (form.plan !== "Todavía no sé" ? ` Me interesa el plan ${form.plan}.` : " Quiero una propuesta para mi restaurante.") +
    (form.mensaje.trim() ? `\n\n${form.mensaje.trim()}` : "")

  const check = () => {
    if (!form.nombre.trim() || !form.restaurante.trim()) {
      toast("Complete su nombre y el de su restaurante", { description: "Así podemos preparar su propuesta." })
      return false
    }
    return true
  }

  return (
    <section id="contacto" className="px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <Card className={cn("relative gap-0 overflow-hidden p-0 lg:grid lg:grid-cols-2", glass)}>
          <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-primary/25 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -bottom-28 size-72 rounded-full bg-brass/25 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-8 p-6 sm:p-10">
            <div>
              <h2 className="font-serif text-3xl font-medium tracking-[-0.01em] text-balance md:text-4xl">Solicite una propuesta para su restaurante</h2>
              <p className="mt-4 text-lg text-pretty text-muted-foreground">
                Cuéntenos sobre su restaurante y le enviamos una propuesta con el plan que mejor le queda. La conversación sigue por WhatsApp.
              </p>
            </div>
            <WaButton size="lg" variant="outline" className={cn("w-fit", glass)}>
              <MessageCircle />
              Escribir directo por WhatsApp
            </WaButton>
          </div>
          <CardContent className="relative border-t p-6 sm:p-10 lg:border-t-0 lg:border-l">
            <CardHeader className="px-0 pb-6">
              <CardTitle className="text-lg">Sus datos</CardTitle>
              <CardDescription>Con esto armamos el mensaje; usted lo revisa antes de enviarlo.</CardDescription>
            </CardHeader>
            <form className="grid gap-5" onSubmit={(e) => e.preventDefault()}>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="c-nombre">Nombre</Label>
                  <Input id="c-nombre" autoComplete="name" placeholder="Su nombre" value={form.nombre} onChange={set("nombre")} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="c-restaurante">Restaurante</Label>
                  <Input id="c-restaurante" autoComplete="organization" placeholder="Nombre del restaurante" value={form.restaurante} onChange={set("restaurante")} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="c-plan">Plan de interés</Label>
                <select
                  id="c-plan"
                  value={form.plan}
                  onChange={set("plan")}
                  className="h-11 w-full rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
                >
                  <option>Todavía no sé</option>
                  {plans.map((p) => (
                    <option key={p.name}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="c-mensaje">Mensaje (opcional)</Label>
                <Textarea id="c-mensaje" placeholder="Qué tipo de restaurante tiene, si ya tiene dominio, qué le gustaría mostrar..." value={form.mensaje} onChange={set("mensaje")} />
              </div>
              <WaButton size="lg" className="w-full" message={message} check={check}>
                Enviar por WhatsApp
              </WaButton>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t px-4 py-10 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="grid gap-3">
          <Logo />
          <p className="max-w-sm text-sm text-muted-foreground">Páginas web para restaurantes, cafeterías y bares en Guatemala, con diseño, hosting y mantenimiento en un solo plan.</p>
        </div>
        <nav className="grid content-start gap-2 text-sm" aria-label="Servicio">
          <p className="font-medium">Servicio</p>
          <a className="text-muted-foreground hover:text-foreground" href="#demos">Demos</a>
          <a className="text-muted-foreground hover:text-foreground" href="#planes">Planes y precios</a>
          <a className="text-muted-foreground hover:text-foreground" href="#proceso">Cómo trabajamos</a>
          <a className="text-muted-foreground hover:text-foreground" href="#preguntas">Preguntas frecuentes</a>
        </nav>
        <div className="grid content-start gap-2 text-sm">
          <p className="font-medium">Contacto</p>
          <a className="text-muted-foreground hover:text-foreground" href="#contacto">Solicitar propuesta</a>
          <a className="text-muted-foreground hover:text-foreground" href="cuenta/">Entrar a mi cuenta</a>
          <a className="text-muted-foreground hover:text-foreground" href="legal/#privacidad">Aviso de privacidad</a>
          <a className="text-muted-foreground hover:text-foreground" href="legal/#terminos">Términos</a>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-6xl flex-wrap justify-between gap-2 border-t pt-6 text-sm text-muted-foreground">
        <span>© 2026 Maître</span>
        <span>Los demos muestran restaurantes ficticios. Fotos de Unsplash y Pexels.</span>
      </div>
    </footer>
  )
}
