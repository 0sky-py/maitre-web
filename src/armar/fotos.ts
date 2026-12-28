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

/**
 * El color del borde de una foto donde va a ir el texto (arriba y a un lado), para que el fondo de la
 * lámina se funda con ella. Las fotos de ejemplo vienen de otro sitio y no se pueden leer: devuelve "".
 */
export async function colorDeBorde(id: string, lado: "izq" | "der" = "izq"): Promise<string> {
  const src = verFoto(id, 200, 0)
  if (!src) return ""
  try {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.src = src
    await img.decode()
    const n = 48
    const c = document.createElement("canvas")
    c.width = c.height = n
    const ctx = c.getContext("2d", { willReadFrequently: true })!
    ctx.drawImage(img, 0, 0, n, n)
    const suma = [0, 0, 0, 0]
    const leer = (x: number, y: number, w: number, h: number) => {
      const d = ctx.getImageData(x, y, w, h).data
      for (let i = 0; i < d.length; i += 4) for (const k of [0, 1, 2]) suma[k] += d[i + k]
      suma[3] += d.length / 4
    }
    // El texto va a la izquierda cuando la foto está a la derecha: cuenta el borde de ese lado y el de arriba.
    leer(lado === "der" ? n - 4 : 0, 0, 4, n)
    leer(0, 0, n, 4)
    return "#" + suma.slice(0, 3).map((v) => Math.round(v / suma[3]).toString(16).padStart(2, "0")).join("")
  } catch {
    return ""
  }
}

/**
 * El encuadre de una foto de ejemplo: "p:123@30,45,180" la acerca a 180 % hacia el punto 30 %, 45 %.
 * Así una misma foto con varias personas sirve para mostrar cada prenda.
 */
export function encuadre(id: string | undefined) {
  const m = /^[up]:[\w-]+@(\d+),(\d+),(\d+)$/.exec(id ?? "")
  return m ? { x: Math.min(100, +m[1]), y: Math.min(100, +m[2]), z: Math.min(400, Math.max(100, +m[3])) / 100 } : null
}

/** Dirección de una foto (de ejemplo o subida). Con h = 0 la foto conserva sus proporciones. */
export function verFoto(id: string | undefined, w: number, h: number): string {
  if (!id) return ""
  id = id.replace(/@[\d,]+$/, "")
  if (id.startsWith("data:")) return id
  const n = FOTO_NUBE.exec(id)
  if (n) return `${window.CONFIG?.supabaseUrl ?? ""}/storage/v1/object/public/fotos/${n[1]}`
  const m = /^([up]):([\w-]+)$/.exec(id)
  if (!m) return ""
  return m[1] === "p"
    ? `https://images.pexels.com/photos/${m[2]}/pexels-photo-${m[2]}.jpeg?auto=compress&cs=tinysrgb&w=${w}${h ? `&fit=crop&h=${h}` : ""}`
    : `https://images.unsplash.com/photo-${m[2]}?auto=format&w=${w}${h ? `&fit=crop&h=${h}` : ""}&q=${h ? 70 : 75}`
}
