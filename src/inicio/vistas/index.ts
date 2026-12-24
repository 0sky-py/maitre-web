// Capturas reales de cada plantilla. Se generan abriendo los demos en un navegador; el nombre es plantilla-acabado.
import techos from "./techos.json"

const archivos = import.meta.glob<string>("./*.webp", { eager: true, query: "?url", import: "default" })

/** Dirección de una captura: "titanio-blanco" (celular), "cel-titanio" (celular, página completa) o "pc-titanio" (computadora). */
export const vista = (nombre: string) => archivos[`./${nombre}.webp`]

/** El color de la parte de arriba de la captura, para la barra de estado del teléfono. */
export function techo(nombre: string): { fondo: string; tinta: string } {
  const fondo = (techos as Record<string, string>)[nombre] ?? "#000000"
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(fondo.slice(i, i + 2), 16))
  return { fondo, tinta: r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#000000" : "#ffffff" }
}
