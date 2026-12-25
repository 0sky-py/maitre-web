import { normalizar } from "@/armar/normalizar"
import type { Sitio } from "@/armar/tipos"
import { MARCA } from "@/lib/marca"
import { nube } from "./cliente"

export type EstadoPagina = "borrador" | "enviado" | "publicado" | "pausado"

/** Lo que se sabe de una página guardada en la cuenta. */
export type FichaNube = { id: string; version: number; estado: EstadoPagina; plan: string | null; direccion: string | null; pendiente: boolean; actualizado: string }

export type PaginaNube = FichaNube & {
  sitio: Sitio
  paso: number
  menuEditado: boolean
  /** true si lo que se ve en público es distinto del borrador. */
  cambios: boolean
  dominio: string | null
  correo?: string
}

/** Planes en los que el negocio publica sus propios cambios. */
export const conPanel = (plan: string | null | undefined) => ["Pedidos", "Firma", "Max"].includes(plan ?? "")

const MENSAJES: Record<string, string> = {
  sin_sesion: "Tu sesión terminó. Vuelve a entrar.",
  sin_permiso: "No tienes permiso para hacer eso.",
  conflicto: "Esta página cambió en otro dispositivo.",
  pagina_muy_grande: "Tu página es demasiado grande. Quita algunos productos o textos.",
  limite_paginas: "Llegaste al máximo de 10 páginas por cuenta.",
  plan_sin_panel: `En tu plan, los cambios los publica ${MARCA}. Toca Pedir que publiquen mis cambios.`,
  falta_direccion: "Falta elegir el plan y la dirección de la página.",
  direccion_ocupada: "Esa dirección o ese dominio ya lo usa otra página.",
  direccion_invalida: "Revisa la dirección: de 3 a 40 letras sin tilde, números o guiones.",
}

export class ErrorNube extends Error {
  codigo: string
  constructor(codigo: string, mensaje: string) {
    super(mensaje)
    this.codigo = codigo
  }
}

function traducir(e: { message?: string; status?: number } | null): ErrorNube {
  const m = e?.message ?? ""
  const codigo = Object.keys(MENSAJES).find((k) => m.includes(k))
  if (codigo) return new ErrorNube(codigo, MENSAJES[codigo])
  if (/JWT|token/i.test(m)) return new ErrorNube("sin_sesion", MENSAJES.sin_sesion)
  return new ErrorNube("conexion", "No pudimos conectarnos. Revisa tu internet e inténtalo de nuevo.")
}

async function llamar<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await nube().rpc(fn, args)
  if (error) throw traducir(error)
  return data as T
}

type Fila = {
  id: string
  borrador: unknown
  publicado?: unknown
  cambios?: boolean
  menu_editado: boolean
  paso?: number
  version: number
  estado: EstadoPagina
  pendiente: boolean
  plan: string | null
  direccion: string | null
  dominio: string | null
  actualizado: string
  correo?: string
}

function deFila(f: Fila): PaginaNube | null {
  const sitio = normalizar(f.borrador)
  if (!sitio) return null
  return {
    id: f.id,
    sitio,
    version: f.version,
    estado: f.estado,
    plan: f.plan,
    direccion: f.direccion,
    dominio: f.dominio,
    pendiente: f.pendiente,
    actualizado: f.actualizado,
    paso: f.paso ?? 0,
    menuEditado: f.menu_editado,
    cambios: f.cambios ?? JSON.stringify(f.publicado) !== JSON.stringify(f.borrador),
    correo: f.correo,
  }
}

const COLUMNAS = "id,borrador,publicado,menu_editado,paso,version,estado,pendiente,plan,direccion,dominio,actualizado"

export async function misPaginas(): Promise<PaginaNube[]> {
  const { data, error } = await nube().from("paginas").select(COLUMNAS).order("actualizado", { ascending: false })
  if (error) throw traducir(error)
  return (data as Fila[]).map(deFila).filter((p) => p !== null)
}

export async function adminPaginas(): Promise<PaginaNube[]> {
  return (await llamar<Fila[]>("admin_paginas")).map(deFila).filter((p) => p !== null)
}

/** Una página de la cuenta; un administrador también puede abrir las de otros. */
export async function traerPagina(id: string, admin = false): Promise<PaginaNube | null> {
  const { data, error } = await nube().from("paginas").select(COLUMNAS).eq("id", id).maybeSingle()
  if (error) throw traducir(error)
  if (data) return deFila(data as Fila)
  return admin ? ((await adminPaginas()).find((p) => p.id === id) ?? null) : null
}

export const guardarPagina = (id: string, sitio: Sitio, version: number | null, paso: number, menuEditado: boolean) =>
  llamar<FichaNube>("guardar_pagina", { p_id: id, p_datos: sitio, p_version: version, p_paso: paso, p_menu_editado: menuEditado })

export const pedirPublicacion = (id: string) => llamar<void>("pedir_publicacion", { p_id: id })
export const publicarCambios = (id: string) => llamar<void>("publicar_cambios", { p_id: id })
export const administrar = (id: string, estado: EstadoPagina, plan: string | null, direccion: string, dominio: string) =>
  llamar<void>("admin_pagina", { p_id: id, p_estado: estado, p_plan: plan, p_direccion: direccion, p_dominio: dominio })

export async function borrarPagina(id: string) {
  await llamar<void>("borrar_pagina", { p_id: id })
  // Sus fotos también se borran. Si falla, no pasa nada: ya nadie las usa.
  try {
    const { data } = await nube().auth.getSession()
    const carpeta = `${data.session?.user.id}/${id}`
    const { data: fotos } = await nube().storage.from("fotos").list(carpeta, { limit: 500 })
    if (fotos?.length) await nube().storage.from("fotos").remove(fotos.map((f) => `${carpeta}/${f.name}`))
  } catch {
    /* sin conexión */
  }
}

// ---- Fotos: las que se subieron en el armador (data:) pasan a la cuenta (s:cuenta/página/archivo) ----

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }

export function reemplazarFotos(s: Sitio, cambios: Map<string, string>): Sitio {
  if (!cambios.size) return s
  return JSON.parse(JSON.stringify(s, (_k, v) => (typeof v === "string" && v.startsWith("data:image/") ? (cambios.get(v) ?? v) : v)))
}

export async function subirFotos(s: Sitio, uid: string, pagina: string): Promise<Map<string, string>> {
  const propias = new Set<string>()
  JSON.stringify(s, (_k, v) => {
    if (typeof v === "string" && v.startsWith("data:image/")) propias.add(v)
    return v
  })
  const cambios = new Map<string, string>()
  for (const dato of propias) {
    const blob = await (await fetch(dato)).blob()
    const huella = new Uint8Array(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()))
    const nombre = [...huella.slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("") + "." + (EXT[blob.type] ?? "jpg")
    const ruta = `${uid}/${pagina}/${nombre}`
    const { error } = await nube().storage.from("fotos").upload(ruta, blob, { contentType: blob.type, cacheControl: "31536000" })
    // Si ya existe, es la misma foto: el nombre sale de su contenido.
    if (error && !/exists|duplicate/i.test(error.message)) throw new ErrorNube("fotos", "No se pudo subir una de tus fotos. Prueba con otra o inténtalo de nuevo.")
    cambios.set(dato, `s:${ruta}`)
  }
  return cambios
}

// ---- Direcciones ----

const base = () => new URL("../", document.baseURI)
/** La dirección pública, la que va en el QR: .../r/?lafonda */
export const urlPublica = (direccion: string) => new URL(`r/?${direccion}`, base()).href
/** Vista previa del borrador, para quien tenga el enlace. */
export const urlBorrador = (s: Sitio, id: string) => new URL(`demos/${s.plantilla}.html?v=${id}`, base()).href
