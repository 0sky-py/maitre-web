import { TIPO } from "@/armar/normalizar"
import type { Sitio } from "@/armar/tipos"

const ejemplo = (f?: string) => !!f && /^[up]:/.test(f)

/** Lo que falta antes de publicar. `paso` es el paso del armador donde se arregla. */
export function loQueFalta(s: Sitio, menuEditado: boolean): { texto: string; paso: number }[] {
  const tienda = TIPO[s.plantilla] === "tienda"
  const items = s.menu.flatMap((c) => c.items)
  const r: { texto: string; paso: number }[] = []
  if (!s.nombre.trim()) r.push({ texto: `Falta el nombre ${tienda ? "de la tienda" : "del restaurante"}`, paso: 1 })
  if (tienda) {
    if (!s.laminas) r.push({ texto: "El carrusel es el de ejemplo; se publica con tus productos destacados", paso: 1 })
    else if (s.laminas.some((l) => ejemplo(l.foto))) r.push({ texto: "El carrusel tiene fotos de ejemplo", paso: 1 })
  } else {
    if (s.galeria?.some((f) => ejemplo(f.foto))) r.push({ texto: "Las fotos del lugar son de ejemplo", paso: 1 })
    if (!s.portada) r.push({ texto: "La foto de portada es de ejemplo", paso: 1 })
  }
  if (!menuEditado) r.push({ texto: `${tienda ? "Los productos todavía son los" : "El menú todavía es el"} de ejemplo`, paso: 2 })
  else {
    if (!items.length) r.push({ texto: tienda ? "Todavía no hay productos" : "El menú está vacío", paso: 2 })
    const sinPrecio = items.filter((i) => !i.precio).length
    if (sinPrecio) r.push({ texto: `${sinPrecio === 1 ? "Hay 1" : `Hay ${sinPrecio}`} ${tienda ? (sinPrecio === 1 ? "producto" : "productos") : sinPrecio === 1 ? "plato" : "platos"} sin precio`, paso: 2 })
    if (tienda) {
      const prestadas = items.filter((i) => ejemplo(i.foto)).length
      if (prestadas) r.push({ texto: `${prestadas === 1 ? "1 producto tiene" : `${prestadas} productos tienen`} foto de ejemplo`, paso: 2 })
      const sinFoto = items.filter((i) => !i.foto).length
      if (sinFoto) r.push({ texto: `${sinFoto === 1 ? "1 producto no tiene" : `${sinFoto} productos no tienen`} foto`, paso: 2 })
    }
  }
  if (!s.whatsapp) r.push({ texto: "Falta el WhatsApp para recibir mensajes", paso: 3 })
  if (!s.direccion.trim() && !(tienda && s.recoger === false)) r.push({ texto: "Falta la dirección del local", paso: 3 })
  return r
}
