import type { Categoria, Color, Dato, Dia, Estreno, Grupo, Guia, Lamina, Look, Pago, PlantillaId, Plato, Razon, Sitio, TipoNegocio } from "./tipos"

// Una página que llega de afuera (un enlace #c=..., la nube o el navegador) se revisa antes de usarla:
// solo se guardan los campos conocidos y con el tipo correcto. La usan el armador, las cuentas y las tiendas.

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").slice(0, max) : "")
const numero = (v: unknown, max = 10_000_000) => {
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 ? Math.min(Math.round(n * 100) / 100, max) : 0
}
const lista = (v: unknown, max: number): Record<string, unknown>[] => (Array.isArray(v) ? v.slice(0, max).filter((x) => x && typeof x === "object") : [])
export const FOTO_NUBE = /^s:([0-9a-f-]{36}\/[0-9a-f-]{36}\/[\w-]{6,64}\.(?:jpg|png|webp))$/
export const foto = (v: unknown) =>
  typeof v === "string" && (/^[up]:[\w-]{3,80}(?:@\d{1,3},\d{1,3},\d{3})?$/.test(v) || FOTO_NUBE.test(v) || /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)) ? v : ""
const fotos = (v: unknown, max: number) => (Array.isArray(v) ? v.map(foto).filter(Boolean).slice(0, max) : [])
export const hex = (v: unknown) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : "")
const hora = (v: unknown) => (typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : "")
/** Los ids van en direcciones y en atributos: solo letras, números y guiones. */
const idValido = (v: unknown, si_no: string) => (typeof v === "string" && /^[A-Za-z0-9][\w-]{0,40}$/.test(v) ? v : si_no)

export const TIPO: Record<PlantillaId, TipoNegocio> = {
  titanio: "tienda",
  silicio: "tienda",
  lino: "tienda",
  lona: "tienda",
  seda: "tienda",
  ceniza: "restaurante",
  bruma: "restaurante",
  chispa: "restaurante",
}
const PLANTILLAS = Object.keys(TIPO) as PlantillaId[]
/** Las que venden ropa: usan tallas, guía de tallas y looks. */
export const ROPA: PlantillaId[] = ["lino", "lona", "seda"]
export const deRopa = (s: { plantilla: PlantillaId } | null | undefined) => !!s && ROPA.includes(s.plantilla)
export const PAGOS: Pago[] = ["efectivo", "transferencia", "tarjeta"]
export const CUOTAS = [0, 3, 6, 10, 12, 18, 24]
export const ICONOS = ["garantia", "envio", "cuotas", "soporte", "original", "cambio", "tienda", "regalo", "rayo", "herramienta"]

/** Campos que solo tienen los productos de una tienda. */
function deTienda(i: Record<string, unknown>): Partial<Plato> {
  const colores: Color[] = lista(i.colores, 12)
    .map((c) => ({ nombre: texto(c.nombre, 30).trim(), hex: hex(c.hex) || "#8e8e93", ...(fotos(c.fotos, 6).length ? { fotos: fotos(c.fotos, 6) } : {}) }))
    .filter((c) => c.nombre)
  const grupos: Grupo[] = lista(i.grupos, 4)
    .map((g) => ({
      nombre: texto(g.nombre, 30).trim(),
      opciones: lista(g.opciones, 16)
        .map((o) => ({
          nombre: texto(o.nombre, 40).trim(),
          ...(numero(o.mas) ? { mas: numero(o.mas) } : {}),
          ...(o.quedan === undefined || o.quedan === null || o.quedan === "" ? {} : { quedan: Math.floor(numero(o.quedan, 100000)) }),
        }))
        .filter((o) => o.nombre),
    }))
    .filter((g) => g.nombre && g.opciones.length)
  const ficha: Dato[] = lista(i.ficha, 24)
    .map((d) => ({ t: texto(d.t, 40).trim(), v: texto(d.v, 120).trim() }))
    .filter((d) => d.t && d.v)
  const marca = texto(i.marca, 30).trim()
  const extra = fotos(i.fotos, 8)
  const quedan = i.quedan === undefined || i.quedan === null || i.quedan === "" ? undefined : Math.floor(numero(i.quedan, 100000))
  return {
    ...(marca ? { marca } : {}),
    ...(numero(i.antes) ? { antes: numero(i.antes) } : {}),
    ...(extra.length ? { fotos: extra } : {}),
    ...(colores.length ? { colores } : {}),
    ...(grupos.length ? { grupos } : {}),
    ...(ficha.length ? { ficha } : {}),
    ...(quedan !== undefined ? { quedan } : {}),
  }
}

/** Lo propio de las tiendas de ropa. Un punto que señala un producto que ya no existe se descarta. */
function ropa(s: Record<string, unknown>, ids: Set<string>): Partial<Sitio> {
  const pct = (v: unknown) => Math.round(Math.min(100, numero(v)) * 10) / 10
  const looks: Look[] = lista(s.looks, 6)
    .map((l, k) => ({
      id: idValido(l.id, `look${k + 1}`),
      titulo: texto(l.titulo, 60),
      foto: foto(l.foto),
      puntos: lista(l.puntos, 6)
        .map((q) => ({ x: pct(q.x), y: pct(q.y), p: texto(q.p, 41), ...(q.color ? { color: texto(q.color, 30) } : {}) }))
        .filter((q) => ids.has(q.p)),
    }))
    .filter((l) => l.foto)
  const guias: Guia[] = lista(s.guias, 4)
    .map((g) => ({
      nombre: texto(g.nombre, 40).trim(),
      filas: (Array.isArray(g.filas) ? g.filas.slice(0, 24) : []).filter(Array.isArray).map((f: unknown[]) => f.slice(0, 8).map((c) => texto(c, 24).trim())),
    }))
    .filter((g) => g.filas.length > 1)
  const e = s.estreno as Record<string, unknown> | null | undefined
  const estreno: Estreno | null =
    e && typeof e === "object" && foto(e.foto) && typeof e.fecha === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(e.fecha)
      ? { titulo: texto(e.titulo, 60), fecha: e.fecha, foto: foto(e.foto), ...(e.texto ? { texto: texto(e.texto, 160) } : {}), ...(hex(e.fondo) ? { fondo: hex(e.fondo) } : {}) }
      : null
  return {
    ...(Array.isArray(s.looks) ? { looks } : {}),
    ...(Array.isArray(s.guias) ? { guias } : {}),
    ...(s.estreno !== undefined ? { estreno } : {}),
    ...(s.citas !== undefined ? { citas: !!s.citas } : {}),
  }
}

export function normalizar(x: unknown): Sitio | null {
  if (!x || typeof x !== "object") return null
  const s = x as Record<string, unknown>
  const plantilla = PLANTILLAS.find((p) => p === s.plantilla)
  if (!plantilla) return null
  const tienda = TIPO[plantilla] === "tienda"
  const horario: Dia[] =
    Array.isArray(s.horario) && s.horario.length === 7
      ? s.horario.map((d: Record<string, unknown>) => (d?.c ? { c: true } : { a: hora(d?.a) || "09:00", z: hora(d?.z) || "18:00" }))
      : Array.from({ length: 7 }, () => ({ a: "09:00", z: "18:00" }))

  const usados = new Set<string>()
  const unico = (id: string) => {
    let y = id
    for (let n = 2; usados.has(y); n++) y = `${id}-${n}`
    usados.add(y)
    return y
  }
  const menu: Categoria[] = lista(s.menu, 30).map((c, ci) => ({
    id: unico(idValido(c.id, `cat${ci + 1}`)),
    nombre: texto(c.nombre, 40) || (tienda ? "Categoría" : "Sección"),
    ...(c.nota ? { nota: texto(c.nota, 80) } : {}),
    ...(c.extras ? { extras: true } : {}),
    ...(c.prefijo ? { prefijo: texto(c.prefijo, 16) } : {}),
    ...(tienda && foto(c.foto) ? { foto: foto(c.foto), ...(hex(c.fondo) ? { fondo: hex(c.fondo) } : {}) } : {}),
    items: lista(c.items, tienda ? 200 : 80).map((i, ii) => ({
      id: unico(idValido(i.id, `p${ci + 1}-${ii + 1}`)),
      nombre: texto(i.nombre, tienda ? 90 : 60) || (tienda ? "Producto" : "Plato"),
      desc: texto(i.desc, tienda ? 600 : 200),
      precio: numero(i.precio),
      foto: foto(i.foto),
      etiqueta: texto(i.etiqueta, 24),
      picante: !!i.picante,
      destacado: !!i.destacado,
      opciones: texto(i.opciones, 20),
      ...(tienda ? deTienda(i) : {}),
    })),
  }))

  const laminas: Lamina[] = lista(s.laminas, 6)
    .map((l, k) => ({
      id: idValido(l.id, `l${k + 1}`),
      titulo: texto(l.titulo, 60),
      ...(l.texto ? { texto: texto(l.texto, 140) } : {}),
      foto: foto(l.foto),
      ...(hex(l.fondo) ? { fondo: hex(l.fondo) } : {}),
      ...(l.lado === "der" ? { lado: "der" as const } : {}),
      ...(l.foco !== undefined ? { foco: Math.min(100, numero(l.foco)) } : {}),
      ...(l.ir ? { ir: texto(l.ir, 41) } : {}),
    }))
    .filter((l) => l.titulo || l.foto)
  const razones: Razon[] = lista(s.razones, 6)
    .map((r) => ({ icono: ICONOS.includes(String(r.icono)) ? String(r.icono) : "original", titulo: texto(r.titulo, 50), texto: texto(r.texto, 140) }))
    .filter((r) => r.titulo)

  return {
    v: 1,
    plantilla,
    paleta: texto(s.paleta, 20),
    nombre: texto(s.nombre, 40),
    eslogan: texto(s.eslogan, 160),
    logo: foto(s.logo),
    portada: foto(s.portada),
    ...(Array.isArray(s.galeria)
      ? { galeria: lista(s.galeria, 5).map((g) => ({ foto: foto(g.foto), texto: texto(g.texto, 140), alt: texto(g.alt, 120) })).filter((g) => g.foto) }
      : {}),
    whatsapp: texto(s.whatsapp, 20).replace(/\D/g, ""),
    direccion: texto(s.direccion, 80),
    referencia: texto(s.referencia, 160),
    mapa: texto(s.mapa, 400),
    instagram: texto(s.instagram, 120),
    facebook: texto(s.facebook, 160),
    horario,
    ...(s.domicilio !== undefined ? { domicilio: !!s.domicilio } : {}),
    ...(s.envio !== undefined && s.envio !== null ? { envio: numero(s.envio, 100000) } : {}),
    ...(tienda
      ? {
          catalogo: !!s.catalogo,
          ...(typeof s.aviso === "string" && s.aviso.trim() ? { aviso: texto(s.aviso, 90) } : {}),
          ...(Array.isArray(s.laminas) ? { laminas } : {}),
          ...(Array.isArray(s.razones) ? { razones } : {}),
          envioGratis: numero(s.envioGratis),
          recoger: s.recoger === undefined ? true : !!s.recoger,
          cuotas: CUOTAS.includes(Number(s.cuotas)) ? Number(s.cuotas) : 0,
          pagos: Array.isArray(s.pagos) ? PAGOS.filter((p) => (s.pagos as unknown[]).includes(p)) : PAGOS.slice(0, 2),
          ...(ROPA.includes(plantilla) ? ropa(s, new Set(menu.flatMap((c) => c.items.map((i) => i.id)))) : {}),
        }
      : {}),
    menu,
    dominio: texto(s.dominio, 80),
    plan: texto(s.plan, 20),
  }
}
