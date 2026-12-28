// Contenido de la página principal. Cambia aquí precios, planes, plantillas y preguntas sin tocar el diseño.

export type Acabado = { id: string; nombre: string; color: string }

/** Los filtros de la zona de plantillas. */
export const tipos = [
  { id: "ropa", nombre: "Ropa" },
  { id: "tecnologia", nombre: "Tecnología" },
  { id: "restaurante", nombre: "Restaurantes" },
  { id: "medida", nombre: "A la medida" },
] as const

export type PlantillaVenta = {
  id: "lino" | "lona" | "seda" | "titanio" | "silicio" | "ceniza" | "bruma" | "chispa" | "asta"
  tipo: (typeof tipos)[number]["id"]
  nombre: string
  para: string
  detalle: string
  acabados: Acabado[]
  /** Si se puede armar en el armador. Asta se hace a la medida. */
  armable: boolean
}

export const plantillas: PlantillaVenta[] = [
  {
    id: "lino",
    tipo: "ropa",
    nombre: "Lino",
    para: "Ropa de mujer, de hombre y de niños",
    detalle: "Se toca la prenda en la foto, se elige la talla y listo.",
    acabados: [
      { id: "anil", nombre: "Añil", color: "#2a4278" },
      { id: "cochinilla", nombre: "Cochinilla", color: "#a1233f" },
      { id: "musgo", nombre: "Musgo", color: "#3d5f41" },
      { id: "nogal", nombre: "Nogal", color: "#4b3425" },
    ],
    armable: true,
  },
  {
    id: "lona",
    tipo: "ropa",
    nombre: "Lona",
    para: "Tenis, gorras y ropa urbana",
    detalle: "Cada quien dice su talla y ve solo lo que hay. Con cuenta regresiva para lanzamientos.",
    acabados: [
      { id: "azul", nombre: "Azul", color: "#2340ff" },
      { id: "asfalto", nombre: "Asfalto", color: "#0d0d0e" },
      { id: "cancha", nombre: "Cancha", color: "#0a6a3d" },
      { id: "balon", nombre: "Balón", color: "#ff5b1f" },
    ],
    armable: true,
  },
  {
    id: "seda",
    tipo: "ropa",
    nombre: "Seda",
    para: "Vestidos, trajes y calzado de ocasión",
    detalle: "Se busca por evento, y la prueba se agenda desde la página.",
    acabados: [
      { id: "malva", nombre: "Malva", color: "#a67f8a" },
      { id: "salvia", nombre: "Salvia", color: "#74907d" },
      { id: "niebla", nombre: "Niebla", color: "#7c89a6" },
      { id: "champan", nombre: "Champán", color: "#a08551" },
    ],
    armable: true,
  },
  {
    id: "titanio",
    tipo: "tecnologia",
    nombre: "Titanio",
    para: "Productos Apple, celulares y accesorios",
    detalle: "Carruseles, colores, capacidades y bolsa de compras.",
    acabados: [
      { id: "blanco", nombre: "Blanco", color: "#f5f5f7" },
      { id: "medianoche", nombre: "Medianoche", color: "#1c1c1e" },
      { id: "salvia", nombre: "Salvia", color: "#2f6b4f" },
      { id: "lavanda", nombre: "Lavanda", color: "#5b4bb5" },
    ],
    armable: true,
  },
  {
    id: "silicio",
    tipo: "tecnologia",
    nombre: "Silicio",
    para: "Computadoras, componentes y tecnología",
    detalle: "Filtros por ficha técnica, comparador y Arma tu PC.",
    acabados: [
      { id: "negro", nombre: "Negro", color: "#000000" },
      { id: "cobalto", nombre: "Cobalto", color: "#3d7bff" },
      { id: "carmin", nombre: "Carmín", color: "#d92f45" },
      { id: "claro", nombre: "Claro", color: "#f3f4f6" },
    ],
    armable: true,
  },
  {
    id: "chispa",
    tipo: "restaurante",
    nombre: "Chispa",
    para: "Hamburguesas, pizza y comida rápida",
    detalle: "Pedidos para recoger o a domicilio, sin comisión.",
    acabados: [
      { id: "clasico", nombre: "Kétchup y mostaza", color: "#f4b400" },
      { id: "lima", nombre: "Lima y naranja", color: "#a8d84e" },
      { id: "mar", nombre: "Azul y amarillo", color: "#1e4fc2" },
    ],
    armable: true,
  },
  {
    id: "ceniza",
    tipo: "restaurante",
    nombre: "Ceniza",
    para: "Asadores y restaurantes a la carta",
    detalle: "Carta por secciones, galería y reservas por WhatsApp.",
    acabados: [
      { id: "brasa", nombre: "Brasa", color: "#c24a33" },
      { id: "vino", nombre: "Vino", color: "#a33247" },
      { id: "monte", nombre: "Monte", color: "#a65f2c" },
    ],
    armable: true,
  },
  {
    id: "bruma",
    tipo: "restaurante",
    nombre: "Bruma",
    para: "Cafés, panaderías y heladerías",
    detalle: "Menú con fotos para el código QR de las mesas.",
    acabados: [
      { id: "niebla", nombre: "Niebla", color: "#2f6fa8" },
      { id: "terracota", nombre: "Terracota", color: "#a84b26" },
      { id: "salvia", nombre: "Salvia", color: "#3f6e50" },
    ],
    armable: true,
  },
  {
    id: "asta",
    tipo: "medida",
    nombre: "Asta",
    para: "Marcas que quieren algo único",
    detalle: "Un ejemplo de lo que hacemos a la medida, con el plan Firma.",
    acabados: [],
    armable: false,
  },
]

/** Una tienda real. Los datos son los que se ven en su página; si cambian, cámbialos aquí. */
export const caso = {
  nombre: "Market Fashion",
  direccion: "https://marketfashion.com.gt",
  dominio: "marketfashion.com.gt",
  texto: "Una tienda de ropa guatemalteca que ya vende en línea. La hicimos de principio a fin: la tienda y el sistema con el que se maneja.",
  hechos: [
    { titulo: "Unas 800 prendas", texto: "Cada una con sus tallas y cuántas quedan." },
    { titulo: "Se busca con una foto", texto: "La clienta sube una imagen y ve prendas parecidas." },
    { titulo: "Se paga al recibir o con tarjeta", texto: "Contra entrega en zonas seleccionadas, o tarjeta con PayPal." },
    { titulo: "Se maneja desde un solo panel", texto: "Ventas, compras, cupones y guías de Cargo Expreso." },
  ],
}

/** Otros negocios. foto: id de Unsplash (la parte después de "photo-" en su dirección). */
export const otros: { nombre: string; texto: string; foto: string; con?: PlantillaVenta["id"]; plan?: "Reservas" }[] = [
  { nombre: "Uniformes y ropa de trabajo", texto: "Con Lino: tallas, existencias y guía de medidas.", foto: "1567401893414-76b7b1e5a7a5", con: "lino" },
  { nombre: "Repuestos y talleres", texto: "Con Silicio: cada pieza con su ficha técnica.", foto: "1558618666-fcd25c85cd64", con: "silicio" },
  { nombre: "Ferretería y abarrotes", texto: "Con Silicio: categorías, buscador y existencias.", foto: "1601598851547-4302969d0614", con: "silicio" },
  { nombre: "Belleza y spa", texto: "Con Titanio, sin bolsa: tus clientes preguntan por WhatsApp.", foto: "1556741533-6e6a62bd8b49", con: "titanio", plan: "Reservas" },
  { nombre: "Algo distinto", texto: "Cuéntanos qué vendes y la diseñamos a la medida.", foto: "1556740738-b6a63e27c4df" },
]

export type Plan = {
  /** Así se guarda en la base de datos; no lo cambies aunque cambies el nombre. */
  id: "Presencia" | "Reservas" | "Pedidos" | "Firma" | "Max"
  nombre: string
  desc: string
  /** Pago único al empezar. */
  instalacion: number
  /** true = "Desde": el precio final se cotiza. */
  desde?: boolean
  mes: number
  /** Año completo: 10 mensualidades. */
  anual: number
  puntos: string[]
  /** Se le pueden agregar pagos con tarjeta, con cotización aparte. Es el acabado de la tarjeta que se muestra. */
  tarjeta?: "perla" | "obsidiana" | "brasa"
  destacado?: string
}

export const planes: Plan[] = [
  {
    id: "Presencia",
    nombre: "Presencia",
    desc: "Para que te encuentren.",
    instalacion: 1200,
    mes: 129,
    anual: 1290,
    puntos: ["Una página con tu información, precios y fotos", "Horario, ubicación y botón de WhatsApp"],
  },
  {
    id: "Reservas",
    nombre: "Catálogo",
    desc: "Para mostrar lo que vendes y que te escriban.",
    instalacion: 2200,
    mes: 229,
    anual: 2290,
    puntos: ["Todo lo de Presencia", "Catálogo o menú con buscador", "Preguntas y reservas por WhatsApp", "Código QR para imprimir", "Ficha de Google Business"],
  },
  {
    id: "Pedidos",
    nombre: "Pedidos",
    desc: "Para vender en línea, sin comisión por venta.",
    instalacion: 3900,
    mes: 399,
    anual: 3990,
    puntos: ["Todo lo de Catálogo", "Bolsa de compras y pedidos por WhatsApp", "Panel para cambiar productos y precios tú mismo"],
    tarjeta: "perla",
    destacado: "Para tiendas en línea",
  },
  {
    id: "Firma",
    nombre: "Firma",
    desc: "Diseñada desde cero para tu marca.",
    instalacion: 8000,
    desde: true,
    mes: 599,
    anual: 5990,
    puntos: ["Todo lo de Pedidos", "Diseño hecho solo para ti", "Animaciones y video de fondo", "Página en español e inglés"],
    tarjeta: "obsidiana",
  },
  {
    id: "Max",
    nombre: "Max",
    desc: "Una página de lanzamiento para tu producto estrella.",
    instalacion: 25000,
    desde: true,
    mes: 1000,
    anual: 10000,
    puntos: ["Todo lo de Pedidos: tu tienda, con bolsa y panel", "Una película de tu producto, grabada o en 3D, que avanza al bajar la página", "Textos que entran en el momento justo", "Colores, capacidades y compra en la misma página"],
    tarjeta: "brasa",
  },
]

/** Pasarelas que dan servicio en Guatemala para cobrar con tarjeta en una página. */
export const pasarelas = "Recurrente, BAC, NeoNet u otra"

export const quetzales = (n: number) => `Q${n.toLocaleString("en-US")}`
/** El nombre con el que se muestra un plan guardado. */
export const nombrePlan = (id: string) => planes.find((p) => p.id === id)?.nombre ?? id

// true = incluido, false = no incluido, texto = detalle
export const comparacion: { que: string; /** En el mismo orden que los planes. */ valores: (boolean | string)[] }[] = [
  { que: "Dominio, hosting y certificado de seguridad", valores: [true, true, true, true, true] },
  { que: "Horario, ubicación y WhatsApp", valores: [true, true, true, true, true] },
  { que: "Soporte por WhatsApp", valores: [true, true, true, true, true] },
  { que: "Catálogo o menú con buscador", valores: [false, true, true, true, true] },
  { que: "Código QR para imprimir", valores: [false, true, true, true, true] },
  { que: "Ficha de Google Business", valores: [false, true, true, true, true] },
  { que: "Reservas de mesa", valores: [false, "WhatsApp", "WhatsApp", "Calendario", "WhatsApp"] },
  { que: "Bolsa de compras", valores: [false, false, true, true, true] },
  { que: "Cambios de productos y precios", valores: ["1 al mes", "4 al mes", "Tu panel", "Tu panel", "Tu panel"] },
  { que: "Pagos con tarjeta", valores: [false, false, "Se cotiza", "Se cotiza", "Se cotiza"] },
  { que: "Página en inglés", valores: [false, false, "Opcional", true, "Opcional"] },
  { que: "Diseño a la medida", valores: [false, false, false, true, true] },
  { que: "Película que avanza al bajar", valores: [false, false, false, false, true] },
]

export const extras = [
  { nombre: "Fotos y video", texto: "De tus productos, tus platos o tu local.", foto: "1564697364552-7f25dd160f2f" },
  { nombre: "Placas con código QR", texto: "En madera, acrílico o metal, para el mostrador o la mesa.", foto: "1642019084045-26e516668025" },
  { nombre: "Otra sucursal", texto: "La misma página, con otra ubicación y otro WhatsApp.", foto: "1752754331999-a20ee211ec20" },
  { nombre: "Sistema de facturación", texto: "Con el plan Pedidos. Se cotiza aparte, según tu negocio.", foto: "1634733988138-bf2c3a2a13fa" },
]

export const pasos = [
  { titulo: "Ármala.", texto: "Elige una plantilla, sube tus fotos y escribe tus precios. Ves cómo queda en el celular mientras la haces. Es gratis." },
  { titulo: "Envíala.", texto: "La recibimos por WhatsApp y la revisamos contigo: textos, fotos, dominio y el plan que te conviene." },
  { titulo: "Publícala.", texto: "La ponemos en línea con tu dominio. Desde ese día, tus clientes te encuentran y tú decides qué cambiar." },
]

export const preguntas = [
  {
    p: "¿Sirve para cualquier negocio?",
    r: "Sí. Lino, Lona y Seda son para tiendas de ropa y calzado. Titanio y Silicio nacieron para celulares y computadoras, y también sirven para repuestos, ferretería o belleza, con tus fotos y tus categorías. Ceniza, Bruma y Chispa son para restaurantes. Si necesitas algo distinto, la diseñamos a la medida.",
  },
  {
    p: "¿Cómo se manejan las tallas?",
    r: "Cada prenda lleva sus tallas y cuántas hay de cada una. Cuando una llega a cero, sale tachada y ya no se puede pedir. Las existencias las cambias tú, una por una o pegando tu inventario de Excel: si cada talla viene en su propia fila, las juntamos en una sola prenda.",
  },
  {
    p: "¿Cómo me pagan mis clientes?",
    r: "El pedido te llega por WhatsApp con los productos, el total y la dirección. Tú confirmas las existencias y cobras como ya lo haces: efectivo o transferencia. Si quieres que paguen con tarjeta dentro de tu página, lo agregamos con una cotización aparte.",
  },
  {
    p: "¿Cómo funcionan los pagos con tarjeta?",
    r: `Se pueden agregar a los planes Pedidos, Firma y Max. Conectamos tu página con la pasarela que elijas: ${pasarelas}. La cuenta se abre a tu nombre con los papeles de tu negocio, y el dinero te llega directo: nosotros no lo tocamos ni vemos los datos de las tarjetas. La conexión se cotiza aparte, y la pasarela cobra su propia comisión por cada venta.`,
  },
  {
    p: "¿Quién sube mis productos?",
    r: "Puedes subirlos tú desde el armador, uno por uno o pegando una lista de Excel. Si son muchos y prefieres que lo hagamos nosotros, mándanos la lista y te decimos cuánto cuesta.",
  },
  {
    p: "¿Quién cambia los precios después?",
    r: "Con los planes Pedidos, Firma y Max, tú: entras con tu correo, cambias lo que quieras y publicas. Con Presencia y Catálogo nos escribes y lo cambiamos nosotros, dentro de los cambios que incluye tu plan.",
  },
  {
    p: "¿Puedo usar las fotos de los ejemplos?",
    r: "Son fotos de bancos de imágenes para que veas cómo queda. En tu página conviene usar las tuyas o las que te dé tu proveedor, para que el cliente reciba exactamente lo que vio.",
  },
  {
    p: "¿Cuánto tarda?",
    r: "Depende del plan y de cuándo recibamos tus fotos y precios. Te damos una fecha de entrega antes de empezar.",
  },
  {
    p: "¿Qué incluye la mensualidad?",
    r: "El dominio, el hosting, el certificado de seguridad, el soporte por WhatsApp y los cambios de tu plan. Si pagas el año completo, pagas 10 meses y recibes 12.",
  },
  {
    p: "¿De quién es el dominio?",
    r: "Tuyo. Lo registramos a tu nombre.",
  },
  {
    p: "¿Qué necesito para el plan Max?",
    r: "El producto y una idea de qué quieres que se vea. Lo grabamos girando, usamos el video oficial si tu proveedor te lo da, o lo modelamos en 3D. Después lo separamos en cuadros para que avance con el dedo. El precio final depende de cuál de los tres caminos te conviene.",
  },
  {
    p: "¿Hacen sistemas de facturación?",
    r: "Sí. Se cotiza aparte, según lo que necesite tu negocio, y funciona con el plan Pedidos, porque factura los pedidos que entran por tu página.",
  },
]
