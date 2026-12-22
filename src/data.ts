// Contenido de la página. Cambie aquí precios, planes, demos y preguntas sin tocar el diseño.

export type Demo = {
  id: string
  name: string
  kind: string
  title: string
  desc: string
  points: string[]
  premium?: boolean
}

export const demos: Demo[] = [
  {
    id: "ceniza",
    name: "Ceniza",
    kind: "Asador",
    title: "Restaurante con reservas",
    desc: "Para restaurantes formales que reciben reservas y quieren mostrar su carta de cortes y vinos.",
    points: ["Carta de cortes y de vinos", "Reservas que llegan armadas por WhatsApp", "Horario, ubicación y botón para llegar"],
  },
  {
    id: "bruma",
    name: "Bruma",
    kind: "Cafetería",
    title: "Menú QR para las mesas",
    desc: "Para cafeterías y restaurantes que quieren cambiar la carta impresa por un menú en el celular.",
    points: ["Menú por categorías, rápido de leer", "Carta en español e inglés con un toque", "Producto del día destacado"],
  },
  {
    id: "chispa",
    name: "Chispa",
    kind: "Hamburguesas",
    title: "Pedidos sin comisión",
    desc: "Para negocios de comida rápida que quieren recibir pedidos sin pagar el porcentaje de las apps.",
    points: ["Carrito con cantidades y total", "El pedido llega armado por WhatsApp", "Para recoger o a domicilio"],
  },
  {
    id: "asta",
    name: "Asta",
    kind: "Casa de cortes",
    title: "Experiencia premium",
    desc: "Para restaurantes de alto nivel que quieren una página que se sienta como entrar al local.",
    points: ["Logo animado y brasas en movimiento", "Carta interactiva sobre un diagrama de res", "Cava de vinos y reservas con calendario"],
    premium: true,
  },
]

export type Plan = {
  name: string
  price: string
  monthly: string
  /** Precio del año completo: 10 mensualidades. Si no quiere ofrecerlo, bórrelo de los planes. */
  annual?: string
  desc: string
  features: string[]
  badge?: string
  highlight?: boolean
  premium?: boolean
}

export const plans: Plan[] = [
  {
    name: "Presencia",
    price: "Q1,200",
    monthly: "Q129",
    annual: "Q1,290",
    desc: "Para aparecer en internet con su menú, horario y ubicación.",
    features: ["Página de una sección", "Menú con precios", "Horario, ubicación y WhatsApp", "Dominio, hosting y certificado de seguridad"],
  },
  {
    name: "Reservas",
    price: "Q2,200",
    monthly: "Q229",
    annual: "Q2,290",
    desc: "Para restaurantes que reciben reservas y usan menú en la mesa.",
    features: ["Todo lo de Presencia", "Galería de fotos", "Reservas por WhatsApp", "Menú QR para sus mesas", "Ficha de Google Business", "Hasta 4 cambios de menú al mes"],
    badge: "Recomendado",
    highlight: true,
  },
  {
    name: "Pedidos",
    price: "Q3,900",
    monthly: "Q399",
    annual: "Q3,990",
    desc: "Para vender en línea sin pagar comisiones por pedido.",
    features: ["Todo lo de Reservas", "Pedidos en línea con carrito", "Panel para editar su menú", "Carta en inglés", "Pagos en línea (próximamente)"],
  },
  {
    name: "Firma",
    price: "Desde Q8,000",
    monthly: "Q599",
    annual: "Q5,990",
    desc: "Diseño a la medida para restaurantes de alto nivel.",
    features: ["Diseño hecho solo para su restaurante", "Animaciones y video de fondo", "Carta interactiva y cava de vinos", "Reservas con calendario", "Página en español e inglés"],
    badge: "A la medida",
    premium: true,
  },
]

// true = incluido, false = no incluido, texto = detalle
export const comparison: { feature: string; values: (boolean | string)[] }[] = [
  { feature: "Menú, horario y ubicación", values: [true, true, true, true] },
  { feature: "Botón de WhatsApp", values: [true, true, true, true] },
  { feature: "Dominio, hosting y seguridad", values: [true, true, true, true] },
  { feature: "Galería de fotos", values: [false, true, true, true] },
  { feature: "Reservas", values: [false, "WhatsApp", "WhatsApp", "Calendario"] },
  { feature: "Menú QR para mesas", values: [false, true, true, true] },
  { feature: "Ficha de Google Business", values: [false, true, true, true] },
  { feature: "Cambios de menú", values: ["1 al mes", "4 al mes", "Su panel", "Su panel"] },
  { feature: "Pedidos en línea", values: [false, false, true, "Opcional"] },
  { feature: "Pagos en línea", values: [false, false, "Próximamente", "Próximamente"] },
  { feature: "Carta en inglés", values: [false, false, true, true] },
  { feature: "Diseño a la medida y animaciones", values: [false, false, false, true] },
]

// photo: id de la foto en Unsplash (la parte después de "photo-" en su dirección).
export const extras = [
  { name: "Placas QR para mesas", detail: "En madera, acrílico o metal", photo: "1642019084045-26e516668025", alt: "Placa con el código QR del menú" },
  { name: "Sesión de fotos y video", detail: "De sus platos y su local", photo: "1564697364552-7f25dd160f2f", alt: "Persona tomando una foto a un plato" },
  { name: "Sucursal adicional", detail: "Misma página, otra ubicación", photo: "1752754331999-a20ee211ec20", alt: "Fachada de un local con toldo negro" },
  { name: "Sistema de facturación", detail: "Cotización aparte. Funciona con el plan Pedidos", photo: "1634733988138-bf2c3a2a13fa", alt: "Terminal de pago imprimiendo un comprobante" },
]

export const steps = [
  { title: "Conversemos", text: "Escríbanos por WhatsApp. Revisamos qué necesita su restaurante y le recomendamos un plan." },
  { title: "Envíe su material", text: "Su menú con precios, logo, fotos del local y de los platos, horario y ubicación." },
  { title: "Revise y publique", text: "Le mostramos la página antes de publicarla. Cuando la aprueba, la ponemos en línea con su dominio." },
]

export const faqs = [
  {
    q: "¿Quién cambia el menú cuando sube un precio?",
    a: "Nosotros, cuando nos escribe por WhatsApp, dentro de los cambios que incluye su plan. En los planes Pedidos y Firma tiene además un panel: entra con su correo, cambia platos y precios desde el celular y los publica usted mismo.",
  },
  {
    q: "¿Puedo armar la página yo mismo?",
    a: "Sí. En Armar mi página elige un estilo, escribe su menú y ve cómo queda en el celular mientras la edita. Es gratis probarlo. Cuando le guste, nos la envía y la publicamos.",
  },
  {
    q: "¿Por qué no solo un PDF en Google Drive?",
    a: "Un PDF tarda en abrir, se lee mal en el celular y hay que volver a subirlo cada vez que cambia un precio. Su página se ve bien en cualquier pantalla, aparece en Google con su nombre y el QR de sus mesas nunca cambia.",
  },
  {
    q: "¿Qué pasa si mi local tiene mala señal?",
    a: "La página pesa poco, así que carga rápido aun con señal débil. Si su restaurante no usa celulares en la mesa, la página igual le sirve para que lo encuentren en Google, vean su menú y reserven antes de llegar.",
  },
  {
    q: "¿Una página con animaciones y video carga lento?",
    a: "La página no vive en su restaurante, sino en un servidor, así que lo que importa es la conexión del celular de su cliente. Por eso cargamos primero lo esencial (su nombre, su menú y el botón de reservar) y después el video y las animaciones.",
  },
  {
    q: "¿Cuánto tarda en estar lista?",
    a: "Depende del plan y de cuándo recibamos su material. Le damos una fecha de entrega cuando elija su plan.",
  },
  {
    q: "¿Qué incluye la mensualidad?",
    a: "El hosting, el dominio, el certificado de seguridad, el soporte por WhatsApp y los cambios de menú de su plan. Si paga el año completo, paga 10 meses y recibe 12.",
  },
  {
    q: "¿De quién es el dominio?",
    a: "De su restaurante. Lo registramos a su nombre, así que es suyo.",
  },
  {
    q: "¿Pueden hacer un sistema de facturación?",
    a: "Sí. Lo cotizamos aparte del plan, según lo que necesite su negocio. Funciona sobre el plan Pedidos, porque factura los pedidos que entran por su página.",
  },
]
