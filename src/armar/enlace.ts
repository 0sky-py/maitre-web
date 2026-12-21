import type { Sitio } from "./tipos"

// Enlace de vista previa: la página viaja dentro del enlace, comprimida. Las fotos subidas no caben
// en un enlace, así que se quitan (en la vista previa se ven las fotos de ejemplo o ninguna).

const aBase64 = (bytes: Uint8Array) => {
  let s = ""
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

const deBase64 = (b64: string) => {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4)
  return Uint8Array.from(atob(b64.replace(/-/g, "+").replace(/_/g, "/") + pad), (c) => c.charCodeAt(0))
}

export function sinFotosPropias(s: Sitio): Sitio {
  return JSON.parse(JSON.stringify(s, (_k, v) => (typeof v === "string" && v.startsWith("data:") ? "" : v)))
}

export function tieneFotosPropias(s: Sitio) {
  return JSON.stringify(s).includes('"data:image/')
}

export async function codificar(obj: unknown): Promise<string> {
  const json = JSON.stringify(obj)
  if (typeof CompressionStream !== "undefined") {
    const buf = await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()
    return "z" + aBase64(new Uint8Array(buf))
  }
  return "j" + aBase64(new TextEncoder().encode(json))
}

export async function decodificar(codigo: string): Promise<unknown> {
  const tipo = codigo[0]
  const bytes = deBase64(codigo.slice(1))
  if (tipo === "z") {
    const txt = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text()
    return JSON.parse(txt)
  }
  return JSON.parse(new TextDecoder().decode(bytes))
}

const base = () => new URL("../", document.baseURI)

/** Enlace a la página guardada en este dispositivo (incluye las fotos subidas). */
export const urlLocal = (s: Sitio, id: string) => new URL(`demos/${s.plantilla}.html?sitio=${encodeURIComponent(id)}`, base()).href

/** Enlace para compartir: funciona en cualquier celular. */
export async function urlCompartir(s: Sitio) {
  return new URL(`demos/${s.plantilla}.html#c=${await codificar(sinFotosPropias(s))}`, base()).href
}
