import { Check } from "lucide-react"

import { HojaPago } from "@/componentes/pago"
import { Button } from "@/components/ui/button"
import { pasarelas } from "@/data"
import { waHref } from "@/lib/whatsapp"

export const pedirPagos = () => waHref("Hola, quiero cobrar con tarjeta en mi página. Mi negocio es: ") ?? "#contacto"

/** Cobro con tarjeta dentro de la página: se prueba aquí mismo, con datos de muestra. */
export function Pagos() {
  return (
    <section id="pagos" className="-scroll-mt-4 overflow-hidden bg-placa py-20 md:py-28">
      <div className="contenido grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:grid-rows-[1fr_1.35fr] lg:gap-y-8">
        <div className="max-w-xl lg:self-end">
          <h2 className="text-[clamp(2.35rem,1.5rem+3.6vw,4.4rem)] leading-[1.01] font-semibold tracking-[-0.042em] text-balance">Que te paguen ahí mismo.</h2>
          <p className="mt-5 text-[19px] leading-snug text-pretty text-suave md:text-[22px]">Tus clientes pagan con tarjeta sin salir de tu página. Lo agregamos a los planes Pedidos, Firma y Max, con una cotización aparte.</p>
        </div>
        <HojaPago articulo="iPhone 17 Pro" detalle="Naranja, 256 GB" precio={12499} className="justify-self-center lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-[430px] lg:self-center" />
        <div className="max-w-xl lg:self-start">
          <ul className="grid gap-3.5 text-[17px] leading-snug">
            {[
              "Tarjetas de crédito y débito, de Guatemala y del extranjero.",
              "Pagos en cuotas, si tu pasarela los ofrece.",
              `Conectamos la pasarela que elijas: ${pasarelas}.`,
              "La cuenta va a tu nombre, así el dinero llega directo a ti.",
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <Check className="mt-0.5 size-5 shrink-0 text-jade" strokeWidth={2.3} aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
          <Button size="lg" asChild className="mt-9">
            <a href={pedirPagos()} target="_blank" rel="noopener">
              Cotizar pagos con tarjeta
            </a>
          </Button>
          <p className="mt-5 max-w-md text-[14px] leading-snug text-pretty text-suave">La pasarela cobra su propia comisión por cada venta y pide los papeles de tu negocio para abrir la cuenta.</p>
        </div>
      </div>
    </section>
  )
}
