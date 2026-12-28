// La página de un negocio: lo mismo que leen las plantillas (public/demos/*.html las de restaurante, src/tienda las de tienda).

import type { FichaNube } from "@/nube/api"

export type TipoNegocio = "tienda" | "restaurante"
export type PlantillaId = "titanio" | "silicio" | "lino" | "lona" | "seda" | "ceniza" | "bruma" | "chispa"

/** Un día de la semana: cerrado (c) o abierto de a hasta z, en formato 24 horas "HH:MM". */
export type Dia = { c?: boolean; a?: string; z?: string }

/** Un color del producto. Sus fotos salen en la galería cuando se elige. */
export type Color = { nombre: string; hex: string; fotos?: string[] }
/** Una variante que puede cambiar el precio: "256 GB", +900. En ropa es la talla, y "quedan" son las unidades de esa talla (0 = agotada). */
export type Opcion = { nombre: string; mas?: number; quedan?: number }
export type Grupo = { nombre: string; opciones: Opcion[] }
/** Una línea de la ficha técnica: "Socket", "AM5". */
export type Dato = { t: string; v: string }

/** Un plato del menú o un producto de la tienda. De "marca" en adelante solo lo usan las tiendas. */
export type Plato = {
  id: string
  nombre: string
  desc?: string
  precio: number
  foto?: string
  etiqueta?: string
  picante?: boolean
  destacado?: boolean
  opciones?: string
  marca?: string
  /** Precio anterior; si es mayor que el actual, el producto sale en Ofertas. */
  antes?: number
  /** Fotos adicionales, además de "foto". */
  fotos?: string[]
  colores?: Color[]
  grupos?: Grupo[]
  ficha?: Dato[]
  /** Unidades disponibles. Sin dato no se muestra; 0 es agotado. */
  quedan?: number
}

export type Categoria = {
  id: string
  nombre: string
  nota?: string
  extras?: boolean
  prefijo?: string
  /** Foto de la categoría y el color con el que se funde (tiendas). */
  foto?: string
  fondo?: string
  items: Plato[]
}

export type FotoLugar = { foto: string; texto?: string; alt?: string }

/** Una lámina del carrusel grande de una tienda. */
export type Lamina = {
  id: string
  titulo: string
  texto?: string
  foto: string
  /** Color de fondo; la foto se funde con él. */
  fondo?: string
  /** De qué lado va el texto en computadora. */
  lado?: "izq" | "der"
  /** Qué parte de la foto se cuida cuando no cabe entera: 0 izquierda, 50 centro, 100 derecha. */
  foco?: number
  /** A dónde lleva: el id de un producto o de una categoría. */
  ir?: string
}

/** Tiendas de ropa: una foto con sus prendas marcadas. x, y: dónde está la prenda, de 0 a 100. */
export type Punto = { x: number; y: number; /** id del producto */ p: string; color?: string }
export type Look = { id: string; foto: string; titulo: string; puntos: Punto[] }

/** Lona: el próximo lanzamiento, con cuenta regresiva. fecha: "2027-01-15T18:00", hora de Guatemala. */
export type Estreno = { titulo: string; texto?: string; fecha: string; foto: string; /** Color de fondo de la foto. */ fondo?: string }

/** Una tabla de la guía de tallas: la primera fila son los títulos. */
export type Guia = { nombre: string; filas: string[][] }

export type Razon = { icono: string; titulo: string; texto: string }
export type Pago = "efectivo" | "transferencia" | "tarjeta"

export type Sitio = {
  v: 1
  plantilla: PlantillaId
  paleta: string
  nombre: string
  eslogan: string
  logo: string
  portada: string
  galeria?: FotoLugar[]
  whatsapp: string
  direccion: string
  referencia: string
  mapa: string
  instagram: string
  facebook: string
  horario: Dia[]
  domicilio?: boolean
  /** Costo del envío. En las tiendas, sin dato se confirma por WhatsApp y 0 es gratis. */
  envio?: number
  /** Solo tiendas, de aquí hasta "citas". */
  /** true = sin bolsa: cada producto se pregunta por WhatsApp. */
  catalogo?: boolean
  /** Sin aviso, láminas o razones propias, la vista previa muestra las del ejemplo y la página publicada no muestra nada. */
  aviso?: string
  laminas?: Lamina[]
  razones?: Razon[]
  /** Compra mínima para que el envío sea gratis (0 = nunca). */
  envioGratis?: number
  recoger?: boolean
  /** Número de cuotas que se muestra junto al precio (0 = no se muestra). */
  cuotas?: number
  pagos?: Pago[]
  /** Solo tiendas de ropa: fotos con prendas marcadas, guía de tallas, próximo lanzamiento (Lona) y pruebas con cita (Seda). */
  looks?: Look[]
  guias?: Guia[]
  estreno?: Estreno | null
  citas?: boolean
  menu: Categoria[]
  dominio?: string
  plan?: string
}

export type Paleta = { id: string; nombre: string; muestra: string[]; vars: Record<string, string> }

export type DatosPlantilla = { id: PlantillaId; paletas: Paleta[]; sitio: Sitio & Record<string, unknown> }

/** Una página guardada en este dispositivo. */
export type Guardado = {
  id: string
  sitio: Sitio
  paso: number
  menuEditado?: boolean
  actualizado: string
  /** Si también está en la cuenta: su ficha, de quién es y la huella de lo último que se guardó allá. */
  nube?: FichaNube & { dueno: string; huella: string }
  /** Se borró de la cuenta desde otro lado: queda solo aquí hasta que la vuelvan a guardar. */
  soloAqui?: boolean
}

declare global {
  interface Window {
    MaitrePlantillas?: Partial<Record<PlantillaId, DatosPlantilla>>
  }
}
