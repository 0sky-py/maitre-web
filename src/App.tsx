import { Toaster } from "@/components/ui/sonner"
import { Barra } from "@/inicio/barra"
import { Caso } from "@/inicio/caso"
import { Contacto, Pasos, Pie, Preguntas } from "@/inicio/cierre"
import { Detalle } from "@/inicio/detalle"
import { Max } from "@/inicio/max"
import { Pagos } from "@/inicio/pagos"
import { Panel } from "@/inicio/panel"
import { Otros, Plantillas } from "@/inicio/plantillas"
import { Portada } from "@/inicio/portada"
import { Precios } from "@/inicio/precios"

export default function App() {
  return (
    <>
      <Barra />
      <main>
        <Portada />
        <Plantillas />
        <Caso />
        <Max />
        <Detalle />
        <Panel />
        <Pagos />
        <Otros />
        <Precios />
        <Pasos />
        <Preguntas />
        <Contacto />
      </main>
      <Pie />
      <Toaster position="bottom-center" />
    </>
  )
}
