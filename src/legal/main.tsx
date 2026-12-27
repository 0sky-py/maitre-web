import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/inter/opsz.css"
import "../index.css"
import { Logo } from "@/componentes/logo"
import { MARCA } from "@/lib/marca"
import { irASeccion } from "@/lib/seccion"
import { waHref } from "@/lib/whatsapp"

// Textos legales. Revísalos con un abogado antes de vender en serio; aquí se describe
// lo que la página hace de verdad con los datos. Si cambia algo del sitio, cámbialo también aquí.
const ACTUALIZADO = "27 de diciembre de 2026"

type Seccion = { h: string; p: string[] }

const PRIVACIDAD: Seccion[] = [
  {
    h: "Qué datos guardamos",
    p: [
      "Si creas una cuenta: tu correo y tu contraseña. La contraseña se guarda cifrada y no podemos verla.",
      "Lo que escribes para tu página: nombre de tu negocio, productos o menú, precios, fotos, dirección, horario, WhatsApp y redes sociales.",
      "Si armas una página sin cuenta, todo queda en tu celular o computadora hasta que tú nos la envíes.",
      "La frase de contacto solo prepara un mensaje de WhatsApp. No guardamos lo que escribes ahí.",
    ],
  },
  {
    h: "Los clientes de tu negocio",
    p: [
      `Los pedidos y las reservas van directo del celular del cliente a tu WhatsApp. ${MARCA} no recibe ni guarda esos nombres, direcciones ni pedidos.`,
      "Si tu página acepta tarjetas, los datos de la tarjeta van directo a la pasarela: no pasan por nosotros.",
      "Lo que un cliente deja en su bolsa o en sus favoritos se guarda solo en su propio dispositivo.",
    ],
  },
  {
    h: "Para qué los usamos",
    p: ["Para guardar, mostrar y publicar tu página, registrar tu dominio, darte soporte y avisarte sobre tu servicio. No vendemos tus datos ni mostramos publicidad."],
  },
  {
    h: "Qué es público",
    p: [
      "Cuando tu página se publica, cualquiera puede ver lo que pusiste en ella, incluidas las fotos.",
      `Antes de publicarla, tu borrador lo ven tú, ${MARCA} y quien tenga el enlace de vista previa que compartas.`,
    ],
  },
  {
    h: "Servicios que usamos",
    p: [
      "Supabase guarda las cuentas, las páginas y las fotos, en servidores de Estados Unidos. GitHub aloja este sitio. WhatsApp lleva los mensajes.",
      "Las letras de las plantillas de restaurante vienen de Google Fonts y las fotos de ejemplo, de Unsplash y Pexels.",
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
    p: [`${MARCA} diseña, publica y mantiene tiendas en línea y páginas web para negocios. Lo que incluye cada plan y su precio están en la página principal. Armar una página para probarla es gratis.`],
  },
  {
    h: "Tu cuenta",
    p: ["Cuida tu contraseña: lo que se haga con ella cuenta como hecho por ti. Si crees que alguien más entró, cámbiala y avísanos."],
  },
  {
    h: "Lo que publicas",
    p: [
      "Tu contenido es tuyo. Nos das permiso de mostrarlo en tu página mientras uses el servicio.",
      "Los precios, las existencias, las garantías y la información de tus productos son responsabilidad tuya. Sube solo fotos que puedas usar.",
      "Si vendes productos de otras marcas, tu página no puede dar a entender que eres la marca ni un distribuidor autorizado, si no lo eres.",
      "Podemos rechazar o pausar una página con contenido ilegal, engañoso o que use la marca de otro negocio sin permiso.",
    ],
  },
  {
    h: "Tus ventas",
    p: [
      `La venta es entre tu negocio y tu cliente. ${MARCA} no cobra, no entrega ni responde por los productos, y no recibe comisión.`,
      `Si tu página acepta tarjetas, el cobro lo procesa la pasarela que contrataste a tu nombre, con sus propias condiciones y comisiones. ${MARCA} no recibe ese dinero ni guarda datos de tarjetas.`,
    ],
  },
  { h: "Tu dominio", p: ["El dominio incluido en tu plan se registra a tu nombre y es tuyo."] },
  {
    h: "Pagos y cancelación",
    p: ["Las fechas de entrega, la forma de pago y las condiciones para cancelar se acuerdan por escrito contigo antes de empezar."],
  },
  { h: "Cambios", p: ["Si cambiamos estos términos o el aviso de privacidad, actualizamos la fecha de esta página."] },
]

function Texto({ id, titulo, secciones }: { id: string; titulo: string; secciones: Seccion[] }) {
  return (
    <section id={id} className="grid scroll-mt-4 gap-8">
      <h1 className="text-[40px] leading-none font-semibold tracking-[-0.04em] text-balance sm:text-[52px]">{titulo}</h1>
      {secciones.map((s) => (
        <div key={s.h} className="grid gap-2">
          <h2 className="text-[21px] font-semibold tracking-[-0.02em]">{s.h}</h2>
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
  const wa = waHref(`Hola, tengo una pregunta sobre mis datos o los términos de ${MARCA}.`)
  return (
    <>
      <header className="dark sticky top-0 z-40 bg-black/85 text-foreground backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-14 max-w-2xl items-center px-5 sm:px-6">
          <Logo href="../" />
        </div>
      </header>
      <main className="mx-auto grid max-w-2xl gap-20 px-5 py-14 text-[17px] leading-relaxed sm:px-6 sm:py-20">
        <Texto id="privacidad" titulo="Aviso de privacidad" secciones={PRIVACIDAD} />
        <Texto id="terminos" titulo="Términos del servicio" secciones={TERMINOS} />
        <p className="border-t pt-6 text-[15px] text-muted-foreground">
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

irASeccion()
