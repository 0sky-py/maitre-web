// La página de un restaurante: lo mismo que leen las plantillas (public/demos/*.html).

import type { FichaNube } from "@/nube/api"

export type PlantillaId = "ceniza" | "bruma" | "chispa"

/** Un día de la semana: cerrado (c) o abierto de a hasta z, en formato 24 horas "HH:MM". */
export type Dia = { c?: boolean; a?: string; z?: string }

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
}

export type Categoria = {
  id: string
  nombre: string
  nota?: string
  extras?: boolean
  prefijo?: string
  items: Plato[]
}

export type FotoLugar = { foto: string; texto?: string; alt?: string }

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
  envio?: number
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
