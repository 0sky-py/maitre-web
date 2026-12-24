import { RAIZ } from "@/lib/marca"
import { TIPO, normalizar } from "./normalizar"
import type { DatosPlantilla, PlantillaId, Sitio, TipoNegocio } from "./tipos"

export type InfoPlantilla = {
  id: PlantillaId
  tipo: TipoNegocio
  nombre: string
  para: string
  desc: string
  /** Acabado con el que se muestra en la tarjeta. */
  acabado: string
  plan: "Presencia" | "Reservas" | "Pedidos"
  /** Qué hace "destacar" un producto o plato en esta plantilla. */
  destacar: string
}

export const PLANTILLAS: InfoPlantilla[] = [
  {
    id: "titanio",
    tipo: "tienda",
    nombre: "Titanio",
    para: "Celulares, accesorios, ropa, belleza",
    desc: "Fotos grandes, colores y tallas, carruseles y bolsa de compras.",
    acabado: "blanco",
    plan: "Pedidos",
    destacar: "Sale en “Lo nuevo”, la primera repisa de tu tienda.",
  },
  {
    id: "silicio",
    tipo: "tienda",
    nombre: "Silicio",
    para: "Computadoras, repuestos, ferretería",
    desc: "Muchos productos: filtros por ficha técnica, comparador y Arma tu PC.",
    acabado: "negro",
    plan: "Pedidos",
    destacar: "Sale en “Lo nuevo”, la primera repisa de tu tienda.",
  },
  {
    id: "ceniza",
    tipo: "restaurante",
    nombre: "Ceniza",
    para: "Asadores y restaurantes a la carta",
    desc: "Carta por secciones, platos de la casa con foto, galería y reservas por WhatsApp.",
    acabado: "brasa",
    plan: "Reservas",
    destacar: "Sale en “De la casa”, arriba de la carta. Necesita foto.",
  },
  {
    id: "bruma",
    tipo: "restaurante",
    nombre: "Bruma",
    para: "Cafés, panaderías y heladerías",
    desc: "Menú con la foto de cada producto y horario. Ideal para el código QR de las mesas.",
    acabado: "niebla",
    plan: "Reservas",
    destacar: "Se muestra como recomendado, arriba del menú.",
  },
  {
    id: "chispa",
    tipo: "restaurante",
    nombre: "Chispa",
    para: "Hamburguesas, pizza, pollo y antojitos",
    desc: "Pedidos con cantidades y opciones que llegan armados a tu WhatsApp.",
    acabado: "clasico",
    plan: "Pedidos",
    destacar: "Sale en el bloque grande, antes del menú, con su botón para agregar.",
  },
]

export const infoDe = (id: PlantillaId) => PLANTILLAS.find((p) => p.id === id)!
export const esTienda = (s: { plantilla: PlantillaId }) => TIPO[s.plantilla] === "tienda"

/** Las palabras del armador cambian según el negocio. */
export const PALABRAS = {
  tienda: {
    negocio: "tienda",
    elNegocio: "la tienda",
    del: "de la tienda",
    item: "producto",
    items: "productos",
    seccion: "categoría",
    secciones: "categorías",
    lista: "catálogo",
    paso: "Productos",
    dominio: "tutienda",
  },
  restaurante: {
    negocio: "restaurante",
    elNegocio: "el restaurante",
    del: "del restaurante",
    item: "plato",
    items: "platos",
    seccion: "sección",
    secciones: "secciones",
    lista: "menú",
    paso: "Menú",
    dominio: "turestaurante",
  },
} as const
export const palabras = (s: { plantilla: PlantillaId } | null | undefined) => PALABRAS[s ? TIPO[s.plantilla] : "tienda"]

const enCurso: Partial<Record<PlantillaId, Promise<DatosPlantilla>>> = {}

/** Carga los colores y el catálogo de ejemplo de una plantilla (los mismos archivos que usa el demo). */
export function cargarPlantilla(id: PlantillaId): Promise<DatosPlantilla> {
  const ya = window.MaitrePlantillas?.[id]
  if (ya) return Promise.resolve(ya)
  enCurso[id] ??= new Promise((ok, mal) => {
    const s = document.createElement("script")
    s.src = `${RAIZ}demos/datos/${id}.js?v=${__VERSION__}`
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
  if (TIPO[d.id] === "tienda") return normalizar(copia(d.sitio))!.menu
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
    ...(TIPO[d.id] === "tienda"
      ? {
          catalogo: false,
          aviso: b.aviso ?? "",
          laminas: b.laminas,
          razones: b.razones,
          domicilio: true,
          envio: b.envio ?? 35,
          envioGratis: b.envioGratis ?? 0,
          recoger: true,
          cuotas: b.cuotas ?? 0,
          pagos: b.pagos ?? ["efectivo", "transferencia"],
        }
      : {}),
    menu: menuDeEjemplo(d),
  }
}

/** Cambia de plantilla sin perder lo que ya se escribió. Si el menú sigue siendo el de ejemplo, toma el de la nueva. */
export function cambiarPlantilla(actual: Sitio, d: DatosPlantilla, menuEditado: boolean): Sitio {
  const nuevo = sitioNuevo(d)
  // De una tienda a un restaurante (o al revés), lo propio de cada uno empieza con el ejemplo; el catálogo ya escrito se conserva.
  const mismoTipo = TIPO[actual.plantilla] === TIPO[d.id]
  return {
    ...(mismoTipo ? nuevo : {}),
    ...actual,
    ...(mismoTipo && menuEditado ? {} : { laminas: nuevo.laminas, razones: nuevo.razones, aviso: nuevo.aviso }),
    ...(mismoTipo
      ? {}
      : { catalogo: nuevo.catalogo, envioGratis: nuevo.envioGratis, recoger: nuevo.recoger, cuotas: nuevo.cuotas, pagos: nuevo.pagos }),
    plantilla: d.id,
    paleta: d.paletas.some((p) => p.id === actual.paleta) ? actual.paleta : d.paletas[0].id,
    menu: menuEditado ? actual.menu : nuevo.menu,
    galeria: actual.galeria ?? nuevo.galeria,
    domicilio: actual.domicilio ?? nuevo.domicilio,
    envio: actual.envio ?? nuevo.envio,
  }
}
