import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/geist"
import "@fontsource-variable/bodoni-moda/opsz.css"
import "../index.css"
import { Logo } from "@/components/site-header"
import { cn, glass } from "@/lib/utils"
import { waHref } from "@/lib/whatsapp"

// Textos legales. Revíselos con un abogado antes de vender en serio; aquí se describe
// lo que la página hace de verdad con los datos. Si cambia algo del sitio, cámbielo también aquí.
const ACTUALIZADO = "22 de diciembre de 2026"

type Seccion = { h: string; p: string[] }

const PRIVACIDAD: Seccion[] = [
  {
    h: "Qué datos guardamos",
    p: [
      "Si creas una cuenta: tu correo y tu contraseña. La contraseña se guarda cifrada y no podemos verla.",
      "Lo que escribes para tu página: nombre del restaurante, menú, precios, fotos, dirección, horario, WhatsApp y redes sociales.",
      "Si armas una página sin cuenta, todo queda en tu celular o computadora hasta que tú nos la envíes.",
      "El formulario de contacto solo prepara un mensaje de WhatsApp. No guardamos lo que escribes ahí.",
    ],
  },
  {
    h: "Los clientes de los restaurantes",
    p: ["Las reservas y los pedidos van directo del celular del cliente al WhatsApp del restaurante. Maître no recibe ni guarda esos nombres, direcciones ni pedidos."],
  },
  {
    h: "Para qué los usamos",
    p: ["Para guardar, mostrar y publicar tu página, registrar tu dominio, darte soporte y avisarte sobre tu servicio. No vendemos tus datos ni mostramos publicidad."],
  },
  {
    h: "Qué es público",
    p: [
      "Cuando tu página se publica, cualquiera puede ver lo que pusiste en ella, incluidas las fotos.",
      "Antes de publicarla, tu borrador lo ven tú, Maître y quien tenga el enlace de vista previa que compartas.",
    ],
  },
  {
    h: "Servicios que usamos",
    p: [
      "Supabase guarda las cuentas, las páginas y las fotos, en servidores de Estados Unidos. GitHub aloja este sitio. WhatsApp lleva los mensajes.",
      "Las letras vienen de Google Fonts y las fotos de ejemplo, de Unsplash y Pexels.",
      "Cuando buscas un dominio, el nombre que escribes se consulta con el registro de Guatemala por medio de Jina, con Verisign y con los servicios de DNS de Google y Cloudflare.",
    ],
  },
  {
    h: "Lo que se guarda en tu navegador",
    p: ["Tu sesión y las páginas que armas, para que sigas donde te quedaste. Al salir de tu cuenta se borran de ese dispositivo las que ya están guardadas en ella. No usamos cookies de publicidad."],
  },
  {
    h: "Ver, corregir o borrar tus datos",
    p: ["Desde tu cuenta puedes cambiar tu página y borrar las que no se han publicado. Para borrar una página publicada o tu cuenta completa, escríbenos por WhatsApp."],
  },
]

const TERMINOS: Seccion[] = [
  {
    h: "El servicio",
    p: ["Maître diseña, publica y mantiene páginas web para restaurantes. Lo que incluye cada plan y su precio están en la página de planes. Armar una página para probarla es gratis."],
  },
  {
    h: "Tu cuenta",
    p: ["Cuida tu contraseña: lo que se haga con ella cuenta como hecho por ti. Si crees que alguien más entró, cámbiala y avísanos."],
  },
  {
    h: "Lo que publicas",
    p: [
      "Tu contenido es tuyo. Nos das permiso de mostrarlo en tu página mientras uses el servicio.",
      "Los precios, las fotos y la información de tu menú son responsabilidad de tu restaurante. Sube solo fotos que puedas usar.",
      "Podemos rechazar o pausar una página con contenido ilegal, engañoso o que use la marca de otro negocio sin permiso.",
    ],
  },
  { h: "Tu dominio", p: ["El dominio incluido en tu plan se registra a nombre de tu restaurante."] },
  {
    h: "Pagos y cancelación",
    p: ["Las fechas de entrega, la forma de pago y las condiciones para cancelar se acuerdan por escrito contigo antes de empezar."],
  },
  { h: "Cambios", p: ["Si cambiamos estos términos o el aviso de privacidad, actualizamos la fecha de esta página."] },
]

function Texto({ id, titulo, secciones }: { id: string; titulo: string; secciones: Seccion[] }) {
  return (
    <section id={id} className="grid scroll-mt-24 gap-8">
      <h1 className="font-serif text-4xl font-medium tracking-[-0.01em]">{titulo}</h1>
      {secciones.map((s) => (
        <div key={s.h} className="grid gap-2">
          <h2 className="text-lg font-semibold">{s.h}</h2>
          {s.p.map((p) => (
            <p key={p} className="text-pretty text-foreground/80">
              {p}
            </p>
          ))}
        </div>
      ))}
    </section>
  )
}

function Legal() {
  const wa = waHref("Hola, tengo una pregunta sobre mis datos o los términos de Maître.")
  return (
    <>
      <div className="bg-decor" aria-hidden="true" />
      <header className={cn("sticky top-0 z-40 border-b", glass)}>
        <div className="mx-auto flex h-14 max-w-3xl items-center px-4 sm:h-16 sm:px-6">
          <Logo href="../" />
        </div>
      </header>
      <main className="mx-auto grid max-w-2xl gap-16 px-4 py-12 leading-relaxed sm:px-6">
        <Texto id="privacidad" titulo="Aviso de privacidad" secciones={PRIVACIDAD} />
        <Texto id="terminos" titulo="Términos del servicio" secciones={TERMINOS} />
        <p className="border-t pt-6 text-sm text-muted-foreground">
          Actualizado el {ACTUALIZADO}. ¿Dudas?{" "}
          <a className="underline underline-offset-4" href={wa ?? "../#contacto"} target="_blank" rel="noopener">
            Escríbenos por WhatsApp
          </a>
          .
        </p>
      </main>
    </>
  )
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Legal />
  </StrictMode>
)
// El enlace trae #privacidad o #terminos, y la página se dibuja después de cargar.
requestAnimationFrame(() => setTimeout(() => document.getElementById(location.hash.slice(1) || "-")?.scrollIntoView(), 50))
