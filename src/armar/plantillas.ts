import type { DatosPlantilla, PlantillaId, Sitio } from "./tipos"

export type InfoPlantilla = {
  id: PlantillaId
  nombre: string
  ejemplo: string
  para: string
  desc: string
  /** Foto de Unsplash para la tarjeta. */
  foto: string
  plan: "Presencia" | "Reservas" | "Pedidos"
  /** Qué hace "destacar" un plato en esta plantilla. */
  destacar: string
}

export const PLANTILLAS: InfoPlantilla[] = [
  {
    id: "ceniza",
    nombre: "Restaurante con reservas",
    ejemplo: "Ceniza",
    para: "Asadores y restaurantes a la carta",
    desc: "Carta completa por secciones, platos de la casa con foto, galería y reservas por WhatsApp.",
    foto: "1546964124-0cce460f38ef",
    plan: "Reservas",
    destacar: "Sale en “De la casa”, arriba de la carta. Necesita foto.",
  },
  {
    id: "bruma",
    nombre: "Cafetería con menú QR",
    ejemplo: "Bruma",
    para: "Cafés, panaderías y heladerías",
    desc: "Menú con foto de cada producto, producto recomendado y horario. Ideal para el QR de las mesas.",
    foto: "1534778101976-62847782c213",
    plan: "Reservas",
    destacar: "Se muestra como recomendado, arriba del menú.",
  },
  {
    id: "chispa",
    nombre: "Comida rápida con pedidos",
    ejemplo: "Chispa",
    para: "Hamburguesas, pizza, pollo y antojitos",
    desc: "Carrito con cantidades y opciones; el pedido llega armado a tu WhatsApp, para recoger o a domicilio.",
    foto: "1586190848861-99aa4a171e90",
    plan: "Pedidos",
    destacar: "Sale en el bloque grande, antes del menú, con su botón para agregar.",
  },
]

export const infoDe = (id: PlantillaId) => PLANTILLAS.find((p) => p.id === id)!

const enCurso: Partial<Record<PlantillaId, Promise<DatosPlantilla>>> = {}

/** Carga los colores y el menú de ejemplo de una plantilla (los mismos archivos que usa el demo). */
export function cargarPlantilla(id: PlantillaId): Promise<DatosPlantilla> {
  const ya = window.MaitrePlantillas?.[id]
  if (ya) return Promise.resolve(ya)
  enCurso[id] ??= new Promise((ok, mal) => {
    const s = document.createElement("script")
    s.src = new URL(`../demos/datos/${id}.js?v=${__VERSION__}`, document.baseURI).href
    s.onload = () => {
      const d = window.MaitrePlantillas?.[id]
      if (d) ok(d)
      else mal(new Error("plantilla vacía"))
    }
    s.onerror = () => {
      delete enCurso[id]
      mal(new Error("no se pudo cargar la plantilla"))
    }
    document.head.appendChild(s)
  })
  return enCurso[id]!
}

const copia = <T,>(x: T): T => JSON.parse(JSON.stringify(x))

/** Menú de ejemplo de la plantilla, sin las traducciones (en una página armada se cambian los textos). */
export function menuDeEjemplo(d: DatosPlantilla): Sitio["menu"] {
  return copia(d.sitio.menu).map((c) => ({
    id: c.id,
    nombre: c.nombre,
    ...(c.nota ? { nota: c.nota } : {}),
    ...(c.extras ? { extras: true } : {}),
    ...(c.prefijo ? { prefijo: c.prefijo } : {}),
    items: c.items.map((i) => {
      const { id, nombre, desc, precio, foto, etiqueta, picante, destacado, opciones } = i
      return { id, nombre, desc, precio, foto, etiqueta, picante, destacado, opciones }
    }),
  }))
}

/** Página nueva: los textos quedan vacíos (la vista previa muestra los del ejemplo) y el menú es el de ejemplo. */
export function sitioNuevo(d: DatosPlantilla): Sitio {
  const b = copia(d.sitio)
  return {
    v: 1,
    plantilla: d.id,
    paleta: d.paletas[0].id,
    nombre: "",
    eslogan: "",
    logo: "",
    portada: "",
    ...(d.id === "ceniza" ? { galeria: b.galeria } : {}),
    whatsapp: "",
    direccion: "",
    referencia: "",
    mapa: "",
    instagram: "",
    facebook: "",
    horario: b.horario,
    ...(d.id === "chispa" ? { domicilio: true, envio: b.envio ?? 15 } : {}),
    menu: menuDeEjemplo(d),
  }
}

/** Cambia de estilo sin perder lo que ya se escribió. Si el menú sigue siendo el de ejemplo, toma el del nuevo estilo. */
export function cambiarPlantilla(actual: Sitio, d: DatosPlantilla, menuEditado: boolean): Sitio {
  const nuevo = sitioNuevo(d)
  return {
    ...actual,
    plantilla: d.id,
    paleta: d.paletas.some((p) => p.id === actual.paleta) ? actual.paleta : d.paletas[0].id,
    menu: menuEditado ? actual.menu : nuevo.menu,
    galeria: actual.galeria ?? nuevo.galeria,
    domicilio: actual.domicilio ?? nuevo.domicilio,
    envio: actual.envio ?? nuevo.envio,
  }
}
