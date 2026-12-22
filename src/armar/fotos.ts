import { FOTO_NUBE } from "./normalizar"

// Las fotos se achican en el celular antes de guardarse, para que la página cargue rápido.

async function abrir(file: File): Promise<CanvasImageSource & { width: number; height: number }> {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file)
    } catch {
      /* algunos formatos solo los abre una imagen normal */
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = "async"
    img.src = url
    await img.decode()
    return img
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}

/**
 * Devuelve la foto como data URL, con su lado más largo en `max` píxeles.
 * Los logos se guardan en PNG para no perder el fondo transparente.
 */
export async function leerFoto(file: File, { max = 960, calidad = 0.78, logo = false } = {}): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("No es una imagen")
  const img = await abrir(file)
  const k = Math.min(1, max / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * k))
  const h = Math.max(1, Math.round(img.height * k))
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  const ctx = c.getContext("2d")!
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(img, 0, 0, w, h)
  const transparente = logo && /png|webp|gif|svg/.test(file.type)
  return transparente ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", calidad)
}

/** Dirección de una foto para mostrarla en el armador (de ejemplo o subida). */
export function verFoto(id: string | undefined, w: number, h: number): string {
  if (!id) return ""
  if (id.startsWith("data:")) return id
  const n = FOTO_NUBE.exec(id)
  if (n) return `${window.MAITRE?.supabaseUrl ?? ""}/storage/v1/object/public/fotos/${n[1]}`
  const m = /^([up]):([\w-]+)$/.exec(id)
  if (!m) return ""
  return m[1] === "p"
    ? `https://images.pexels.com/photos/${m[2]}/pexels-photo-${m[2]}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`
    : `https://images.unsplash.com/photo-${m[2]}?auto=format&fit=crop&w=${w}&h=${h}&q=70`
}
