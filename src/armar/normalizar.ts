import type { Categoria, Dia, PlantillaId, Sitio } from "./tipos"

// Una página que llega en un enlace (#c=...) se revisa antes de abrirla en el armador:
// solo se guardan los campos conocidos y con el tipo correcto.

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "")
const numero = (v: unknown) => {
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 ? n : 0
}
export const FOTO_NUBE = /^s:([0-9a-f-]{36}\/[0-9a-f-]{36}\/[\w-]{6,64}\.(?:jpg|png|webp))$/
const foto = (v: unknown) =>
  typeof v === "string" && (/^[up]:[\w-]{3,80}$/.test(v) || FOTO_NUBE.test(v) || /^data:image\/(jpeg|png|webp);base64,/.test(v)) ? v : ""
const hora = (v: unknown) => (typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : "")
const PLANTILLAS: PlantillaId[] = ["ceniza", "bruma", "chispa"]

export function normalizar(x: unknown): Sitio | null {
  if (!x || typeof x !== "object") return null
  const s = x as Record<string, unknown>
  const plantilla = PLANTILLAS.find((p) => p === s.plantilla)
  if (!plantilla) return null
  const horario: Dia[] =
    Array.isArray(s.horario) && s.horario.length === 7
      ? s.horario.map((d: Record<string, unknown>) => (d?.c ? { c: true } : { a: hora(d?.a) || "09:00", z: hora(d?.z) || "18:00" }))
      : Array.from({ length: 7 }, () => ({ a: "09:00", z: "18:00" }))
  const menu: Categoria[] = (Array.isArray(s.menu) ? s.menu : []).slice(0, 30).map((c: Record<string, unknown>, ci: number) => ({
    id: texto(c?.id, 40) || `cat${ci + 1}`,
    nombre: texto(c?.nombre, 40) || "Sección",
    ...(c?.nota ? { nota: texto(c.nota, 80) } : {}),
    ...(c?.extras ? { extras: true } : {}),
    ...(c?.prefijo ? { prefijo: texto(c.prefijo, 16) } : {}),
    items: (Array.isArray(c?.items) ? c.items : []).slice(0, 80).map((i: Record<string, unknown>, ii: number) => ({
      id: texto(i?.id, 40) || `p${ci + 1}-${ii + 1}`,
      nombre: texto(i?.nombre, 60) || "Plato",
      desc: texto(i?.desc, 200),
      precio: numero(i?.precio),
      foto: foto(i?.foto),
      etiqueta: texto(i?.etiqueta, 24),
      picante: !!i?.picante,
      destacado: !!i?.destacado,
      opciones: texto(i?.opciones, 20),
    })),
  }))
  return {
    v: 1,
    plantilla,
    paleta: texto(s.paleta, 20),
    nombre: texto(s.nombre, 40),
    eslogan: texto(s.eslogan, 160),
    logo: foto(s.logo),
    portada: foto(s.portada),
    ...(Array.isArray(s.galeria)
      ? { galeria: s.galeria.slice(0, 5).map((g: Record<string, unknown>) => ({ foto: foto(g?.foto), texto: texto(g?.texto, 140), alt: texto(g?.alt, 120) })).filter((g) => g.foto) }
      : {}),
    whatsapp: texto(s.whatsapp, 20).replace(/\D/g, ""),
    direccion: texto(s.direccion, 80),
    referencia: texto(s.referencia, 160),
    mapa: texto(s.mapa, 400),
    instagram: texto(s.instagram, 120),
    facebook: texto(s.facebook, 160),
    horario,
    ...(s.domicilio !== undefined ? { domicilio: !!s.domicilio } : {}),
    ...(s.envio !== undefined ? { envio: numero(s.envio) } : {}),
    menu,
    dominio: texto(s.dominio, 80),
    plan: texto(s.plan, 20),
  }
}
