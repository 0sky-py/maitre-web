import { CalendarCheck, MapPin, QrCode, ShieldCheck, ShoppingBag, Zap } from "lucide-react"

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SectionHead } from "@/components/section-head"
import { cn, glass } from "@/lib/utils"

const features = [
  { icon: QrCode, title: "Menú digital con QR", text: "Su carta en el celular de sus clientes. Cambia un precio y el QR de las mesas sigue funcionando." },
  { icon: CalendarCheck, title: "Reservas por WhatsApp", text: "Sus clientes eligen día, hora y personas, y la reserva le llega lista para confirmar." },
  { icon: ShoppingBag, title: "Pedidos sin comisión", text: "Reciba pedidos para recoger o a domicilio sin pagar el porcentaje de las apps de delivery." },
  { icon: MapPin, title: "Aparezca en Google", text: "Configuramos su ficha de Google Business para que lo encuentren en Google Maps." },
  { icon: Zap, title: "Rápida en cualquier celular", text: "Páginas livianas que cargan rápido aun con datos móviles o señal débil." },
  { icon: ShieldCheck, title: "Nosotros nos encargamos", text: "Hosting, dominio, certificado de seguridad y cambios de menú incluidos en su mensualidad." },
]

export function Features() {
  return (
    <section id="beneficios" className="px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          title="Todo lo que su restaurante necesita en internet"
          text="Una sola página para que lo encuentren, vean su menú, reserven y pidan, sin depender de redes sociales ni de apps de terceros."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} className={cn("gap-0", glass)}>
              <CardHeader className="gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <f.icon className="size-5" />
                </span>
                <CardTitle className="text-base">{f.title}</CardTitle>
                <CardDescription className="text-[15px] leading-relaxed">{f.text}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
