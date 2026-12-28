import { createContext, useContext, type ComponentType } from "react"

import type { Producto } from "./util"

/**
 * Lo que cambia de una plantilla de tienda a otra. Lo demás (bolsa, buscador, filtros, pedido por WhatsApp)
 * es igual para todas y vive en esta carpeta.
 */
export type Piel = {
  /** Silicio: ficha técnica, comparador y Arma tu PC. */
  tecnica?: boolean
  /** Ancho entre alto de las fotos de producto. */
  ratio: number
  Barra: ComponentType
  Inicio: ComponentType
  /** La página de un producto. */
  Producto: ComponentType
  /** El producto en cuadrículas y repisas. */
  Tarjeta: ComponentType<{ p: Producto; className?: string }>
  /** Si es true, el aviso de la tienda lo muestra la barra y no la franja común. */
  avisoPropio?: boolean
}

export const ContextoPiel = createContext<Piel | null>(null)
export const usePiel = () => useContext(ContextoPiel)!
