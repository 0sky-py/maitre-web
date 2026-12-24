import { Toaster } from "@/components/ui/sonner"
import { Barra } from "@/inicio/barra"
import { Contacto, Pasos, Pie, Preguntas } from "@/inicio/cierre"
import { Detalle } from "@/inicio/detalle"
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
        <Detalle />
        <Panel />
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
