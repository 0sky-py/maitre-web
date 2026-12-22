import type { Sitio } from "@/armar/tipos"

/** Lo que falta antes de publicar. `paso` es el paso del armador donde se arregla. */
export function loQueFalta(s: Sitio, menuEditado: boolean): { texto: string; paso: number }[] {
  const r: { texto: string; paso: number }[] = []
  if (!s.nombre.trim()) r.push({ texto: "Falta el nombre del restaurante", paso: 1 })
  if (s.galeria?.some((f) => /^[up]:/.test(f.foto))) r.push({ texto: "Las fotos del lugar son de ejemplo", paso: 1 })
  if (!s.portada) r.push({ texto: "La foto de portada es de ejemplo", paso: 1 })
  if (!menuEditado) r.push({ texto: "El menú todavía es el de ejemplo", paso: 2 })
  if (!s.whatsapp) r.push({ texto: "Falta el WhatsApp para recibir mensajes", paso: 3 })
  if (!s.direccion.trim()) r.push({ texto: "Falta la dirección del local", paso: 3 })
  return r
}
