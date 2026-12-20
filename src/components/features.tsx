import { CalendarCheck, MapPin, QrCode, ShieldCheck, ShoppingBag, Zap } from "lucide-react"

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Photo } from "@/components/photo"
import { SectionHead } from "@/components/section-head"
import { cn, glass } from "@/lib/utils"

const features = [
  {
    icon: QrCode,
    title: "Menú digital con QR",
    text: "Su carta en el celular de sus clientes. Cambia un precio y el QR de las mesas sigue funcionando.",
    photo: "1652345408103-7fbe3dd59324",
    alt: "Código QR del menú sobre una mesa con flores",
  },
  {
    icon: CalendarCheck,
    title: "Reservas por WhatsApp",
    text: "Sus clientes eligen día, hora y personas, y la reserva le llega lista para confirmar.",
    photo: "1635548166842-bf67bacbefaa",
    alt: "Letrero de mesa reservada",
  },
  {
    icon: ShoppingBag,
    title: "Pedidos sin comisión",
    text: "Reciba pedidos para recoger o a domicilio sin pagar el porcentaje de las apps de delivery.",
    photo: "1652862729869-2f4e80c1849d",
    alt: "Comida para llevar en cajas de cartón",
  },
  {
    icon: MapPin,
    title: "Aparezca en Google",
    text: "Configuramos su ficha de Google Business para que lo encuentren en Google Maps.",
    photo: "1768162125912-e721d0794b7d",
    alt: "Celular con un mapa abierto sobre una mesa con bebidas",
  },
  {
    icon: Zap,
    title: "Rápida en cualquier celular",
    text: "Páginas livianas que cargan rápido aun con datos móviles o señal débil.",
    photo: "1516210938721-0703012a297a",
    alt: "Persona usando su celular en un restaurante",
  },
  {
    icon: ShieldCheck,
    title: "Nosotros nos encargamos",
    text: "Hosting, dominio, certificado de seguridad y cambios de menú incluidos en su mensualidad.",
    photo: "1499951360447-b19be8fe80f5",
    alt: "Escritorio con computadoras",
  },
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
            <Card key={f.title} className={cn("gap-0 overflow-hidden pt-0", glass)}>
              <Photo
                id={f.photo}
                alt={f.alt}
                ratio={16 / 10}
                widths={[400, 640, 800]}
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                className="aspect-[2/1] w-full bg-muted object-cover sm:aspect-[16/10]"
              />
              <CardHeader className="gap-3">
                <span className="relative -mt-6 grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg ring-4 ring-background">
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
