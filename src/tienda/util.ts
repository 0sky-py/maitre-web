import type { Dia, Grupo, Opcion, Plato, Sitio } from "@/armar/tipos"

export const dinero = (n: number) =>
  "Q" + n.toLocaleString("es-GT", Number.isInteger(n) ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Lo que se paga cada mes al dividir el precio en cuotas. */
export const cuota = (precio: number, n: number) => dinero(Math.ceil((precio / n) * 100) / 100)

export const sinTildes = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

export const reducido = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Blanco o negro, lo que mejor se lea sobre un color. */
export function sobre(hex: string): "#ffffff" | "#1d1d1f" {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return 1.05 / (l + 0.05) >= (l + 0.05) / 0.0625 ? "#ffffff" : "#1d1d1f"
}

// ---- Productos ----

export type Producto = Plato & { cat: string }

export const enOferta = (p: Plato) => !!p.antes && p.antes > p.precio

const TALLA = /^(tallas?|n[úu]mero|medida)/i
/** El grupo de opciones que son tallas, si el producto tiene. */
export const tallasDe = (p: Plato): Grupo | undefined => p.grupos?.find((g) => TALLA.test(g.nombre))
export const hayTalla = (o: Opcion) => o.quedan !== 0

/** Unidades que quedan de un producto con las opciones elegidas; undefined = no se lleva la cuenta. */
export function quedaDe(p: Plato, opciones?: string[]): number | undefined {
  const cuentas = [p.quedan, ...(p.grupos ?? []).map((g, i) => g.opciones.find((o) => o.nombre === opciones?.[i])?.quedan)].filter((n) => n !== undefined)
  return cuentas.length ? Math.min(...cuentas) : undefined
}
/** Sin unidades, o con todas las tallas agotadas. */
export const agotado = (p: Plato) => p.quedan === 0 || !!p.grupos?.some((g) => g.opciones.length > 0 && g.opciones.every((o) => !hayTalla(o)))
export const descuento = (p: Plato) => (enOferta(p) ? Math.round((1 - p.precio / p.antes!) * 100) : 0)
export const conOpciones = (p: Plato) => (p.colores?.length ?? 0) > 1 || !!p.grupos?.length

/** Todas las fotos de un producto, sin repetir. Con un color elegido, primero las de ese color. */
export function fotosDe(p: Plato, color?: string): string[] {
  const c = p.colores?.find((x) => x.nombre === color)
  if (c?.fotos?.length) return [...new Set([...c.fotos, ...(p.fotos ?? [])])]
  return [...new Set([p.foto, ...(p.fotos ?? []), ...(color ? [] : (p.colores ?? []).flatMap((x) => x.fotos ?? []))].filter(Boolean) as string[])]
}

export function todos(s: Sitio): Producto[] {
  return s.menu.flatMap((c) => c.items.map((i) => ({ ...i, cat: c.id })))
}

/** Busca por nombre, marca, categoría, descripción y ficha. Primero lo que empieza igual. */
export function buscar(lista: Producto[], s: Sitio, texto: string): Producto[] {
  const partes = sinTildes(texto).split(/\s+/).filter(Boolean)
  if (!partes.length) return []
  const cats = new Map(s.menu.map((c) => [c.id, c.nombre]))
  const puntos = (p: Producto) => {
    const nombre = sinTildes(`${p.marca ?? ""} ${p.nombre}`)
    const resto = sinTildes([cats.get(p.cat), p.desc, p.etiqueta, ...(p.ficha ?? []).map((d) => `${d.t} ${d.v}`), ...(p.colores ?? []).map((c) => c.nombre)].join(" "))
    let total = 0
    for (const q of partes) {
      if (nombre.split(/\s+/).some((w) => w.startsWith(q))) total += 3
      else if (nombre.includes(q)) total += 2
      else if (resto.includes(q)) total += 1
      else return 0
    }
    return total
  }
  return lista
    .map((p) => ({ p, n: puntos(p) }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .map((x) => x.p)
}

// ---- Horario ----

const DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
const aMin = (t = "0:0") => {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}
const corta = (t = "") => t.replace(/^0(\d)/, "$1")
const alas = (t = "") => `a la${/^0?1:/.test(t) ? "" : "s"} ${corta(t)}`

/** Día (lunes = 0) y minuto actual en Guatemala, sin importar dónde esté el celular. */
export function ahora() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Guatemala", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value])
  )
  return { dia: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(p.weekday), min: Number(p.hour) * 60 + Number(p.minute) }
}

/** "Abierto, cierra a las 20:00" o "Cerrado, abre mañana a las 10:00". */
export function estadoHorario(h: Dia[], { dia, min } = ahora()): { abierto: boolean; texto: string } | null {
  const ayer = h[(dia + 6) % 7]
  const hoy = h[dia]
  if (!ayer.c && aMin(ayer.z) <= aMin(ayer.a) && min < aMin(ayer.z)) return { abierto: true, texto: `Abierto ahora, cierra ${alas(ayer.z)}` }
  if (!hoy.c) {
    const a = aMin(hoy.a)
    const z = aMin(hoy.z) <= a ? aMin(hoy.z) + 1440 : aMin(hoy.z)
    if (min >= a && min < z) return { abierto: true, texto: `Abierto ahora, cierra ${alas(hoy.z)}` }
    if (min < a) return { abierto: false, texto: `Cerrado, abre hoy ${alas(hoy.a)}` }
  }
  for (let k = 1; k <= 7; k++) {
    const d = h[(dia + k) % 7]
    if (!d.c) return { abierto: false, texto: `Cerrado, abre ${k === 1 ? "mañana" : "el " + DIAS[(dia + k) % 7]} ${alas(d.a)}` }
  }
  return null
}

/** Junta los días seguidos con el mismo horario: "Lunes a viernes, 9:00 a 18:30". */
export function gruposHorario(h: Dia[]) {
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  const g: { k: string; ini: number; fin: number; d: Dia }[] = []
  h.forEach((d, i) => {
    const k = d.c ? "c" : `${d.a}-${d.z}`
    const ult = g.at(-1)
    if (ult && ult.k === k) ult.fin = i
    else g.push({ k, ini: i, fin: i, d })
  })
  return g.map((x) => ({
    ini: x.ini,
    fin: x.fin,
    dias:
      x.ini === 0 && x.fin === 6
        ? "Todos los días"
        : x.ini === x.fin
          ? cap(DIAS[x.ini])
          : `${cap(DIAS[x.ini])} ${x.fin === x.ini + 1 ? "y" : "a"} ${DIAS[x.fin]}`,
    horas: x.d.c ? "Cerrado" : `${corta(x.d.a)} a ${corta(x.d.z)}`,
  }))
}

// ---- Contacto ----

export const numeroWa = (n: string) => {
  const d = n.replace(/\D/g, "")
  const w = d.length === 8 ? "502" + d : d
  return w.length >= 10 && w.length <= 15 ? w : ""
}
export const enlaceWa = (num: string, texto: string) => `https://wa.me/${num}?text=${encodeURIComponent(texto)}`

export function redes(s: Sitio) {
  const r: { nombre: string; href: string }[] = []
  const ig = s.instagram.replace(/[?#].*$/, "").replace(/^@/, "").replace(/^https:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, "")
  if (/^[A-Za-z0-9._]{1,30}$/.test(ig)) r.push({ nombre: "Instagram", href: `https://www.instagram.com/${ig}/` })
  const fb = s.facebook.trim().replace(/^@/, "").replace(/^(www\.|m\.)?facebook\.com\//, "")
  if (/^https:\/\/(www\.|m\.)?facebook\.com\//.test(fb)) r.push({ nombre: "Facebook", href: fb })
  else if (/^[A-Za-z0-9.]{3,60}$/.test(fb)) r.push({ nombre: "Facebook", href: `https://www.facebook.com/${fb}` })
  return r
}

export function mapaDe(s: Sitio) {
  try {
    const u = new URL(s.mapa)
    if (u.protocol === "https:") return u.href
  } catch {
    /* sin enlace: se arma con la dirección */
  }
  return s.direccion ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.nombre}, ${s.direccion}`)}` : ""
}

const MEDIDA = /^[\d.,]+\s?(?:mm|cm|m|g|kg|lb|lbs|w|horas?|h|d[ií]as?|semanas?|mes|meses|a[ñn]os?)$/i
const COMUN = /^(?:inal[áa]mbric|al[áa]mbric|recargable|port[áa]til|modular|semimodular|dos |tres |cuatro |inclu)/i
const inicial = (s: string, f: (c: string) => string) => f(s.charAt(0)) + s.slice(1)
/** "RAM" y "USB-C" se quedan como están; "Núcleos" pasa a "núcleos". */
const bajo = (s: string) => (/^\p{Lu}(?!\p{Lu}|\d)/u.test(s) ? inicial(s, (c) => c.toLowerCase()) : s)

/**
 * Los primeros datos de la ficha en una frase: "AM5, 8 núcleos, DDR5".
 * Un valor suelto como "8" o "Hasta 420 mm" no dice nada sin su nombre, así que se lo agrega solo cuando hace falta.
 */
export function resumenFicha(p: Producto, cuantos = 3): string {
  const partes = (p.ficha ?? []).slice(0, cuantos).map(({ t, v }) => {
    const nombre = bajo(t.trim())
    const valor = v.trim()
    if (/^[\d.,]+$/.test(valor)) return `${valor} ${nombre}`
    if (MEDIDA.test(valor)) return `${nombre} de ${valor}`
    if (/^(?:hasta|desde|de|sin|con)\s/i.test(valor)) return `${nombre} ${bajo(valor)}`
    return COMUN.test(valor) ? bajo(valor) : valor
  })
  return inicial(partes.join(", "), (c) => c.toUpperCase())
}

/** Lo que se eligió, como se lee en la bolsa y en el mensaje: "Azul, talla M". */
export function describir(p: Producto, color?: string, opciones?: string[]): string {
  const i = (p.grupos ?? []).findIndex((g) => /^talla/i.test(g.nombre))
  const partes = [color, ...(opciones ?? []).map((o, j) => (o && j === i && !/^(u|ú)ni/i.test(o) ? `talla ${o}` : o))]
  return inicial(partes.filter(Boolean).join(", "), (c) => c.toUpperCase())
}

/** Una "Ocasión" puede traer varias: "Boda, graduación y gala" son tres. Los demás datos de la ficha van tal cual. */
export function valoresDe({ t, v }: { t: string; v: string }): string[] {
  if (!/^ocasi[oó]n/i.test(t.trim())) return [v]
  return v
    .split(/\s*[,;/]\s*|\s+y\s+/)
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => inicial(x, (c) => c.toUpperCase()))
}
