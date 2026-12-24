// Revisión de dominios dentro del armador, sin mandar a nadie a otra página.
//
// .com: el registro de Verisign responde directo desde el navegador (RDAP).
// .gt y .com.gt: el registro de Guatemala (www.gt) no responde a otras páginas, así que su
// respuesta se lee de tres formas, en este orden:
//   1. Tu propio verificador, si pones su dirección en config.js (servidor/verificar-dominio.js).
//   2. Jina Reader (r.jina.ai), un servicio gratuito que abre la página del registro y la devuelve
//      como texto. Es la misma respuesta oficial que verías en www.gt.
//   3. Los servidores de nombres (DNS de Google o Cloudflare): si el dominio ya funciona en internet,
//      está ocupado; si no, "parece libre" y nosotros lo confirmamos antes de registrarlo.

/** "La Fonda de Doña Ana" → "lafondadedonaana" */
export function nombreDominio(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "y")
    .replace(/[^a-z0-9-]+/g, "")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
}

export const valido = (n: string) => /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/.test(n)

export type Estado = "cargando" | "libre" | "parece-libre" | "ocupado" | "revisar"
/** De dónde salió la respuesta: el registro oficial (o tu verificador) o el DNS. */
export type Fuente = "registro" | "dns"
export type Resultado = { estado: Estado; fuente?: Fuente }

const ESPERA_REGISTRO = 9000
const ESPERA_DNS = 5000

async function traer(url: string, ms: number, init?: RequestInit) {
  const control = new AbortController()
  const t = window.setTimeout(() => control.abort(), ms)
  try {
    return await fetch(url, { ...init, signal: control.signal })
  } finally {
    window.clearTimeout(t)
  }
}

/** Lee la página del registro .gt: "no está registrado" es libre; vencimiento, titular o servidores es ocupado. */
export function leerRegistro(texto: string): "libre" | "ocupado" | null {
  if (!/Informaci[oó]n del Nombre de Dominio|Domain Name Information/i.test(texto)) return null
  if (/no\s+est[aá]\s+registrado|is\s+not\s+registered/i.test(texto)) return "libre"
  if (/Expiraci[oó]n|Organizaci[oó]n\s+Titular|Servidores|\bACTIVO\b|\bRESERVADO\b|\bPENDIENTE\b|Expiration|Registrant/i.test(texto)) return "ocupado"
  return null
}

/** Qué fuentes usar. ?fuentes=registro o ?fuentes=dns en la dirección sirve para probar una sola.
 *  Se lee al abrir la página, antes de que el armador cambie la dirección a ?id=... */
const PEDIDAS = new URLSearchParams(location.search).get("fuentes")
function fuentes() {
  const todas = ["propio", "registro", "dns"]
  return PEDIDAS ? todas.filter((f) => PEDIDAS.split(",").includes(f)) : todas
}

async function porVerificadorPropio(dominio: string): Promise<"libre" | "ocupado" | null> {
  const base = String(window.CONFIG?.verificadorDominios ?? "").trim()
  if (!/^https:\/\//.test(base)) return null
  try {
    const r = await traer(`${base}${base.includes("?") ? "&" : "?"}d=${encodeURIComponent(dominio)}`, ESPERA_REGISTRO)
    if (!r.ok) return null
    const j = (await r.json()) as { estado?: string }
    return j.estado === "libre" || j.estado === "ocupado" ? j.estado : null
  } catch {
    return null
  }
}

async function porRegistro(dominio: string): Promise<"libre" | "ocupado" | null> {
  // El número cambia cada 10 minutos: así la respuesta nunca tiene más de 10 minutos.
  const vuelta = Math.floor(Date.now() / 600000)
  const pagina = `https://www.gt/sitio/whois.php?dn=${dominio}.&lang=es&v=${vuelta}`
  try {
    const r = await traer(`https://r.jina.ai/${pagina}`, ESPERA_REGISTRO, { headers: { accept: "text/plain" } })
    if (!r.ok) return null
    return leerRegistro(await r.text())
  } catch {
    return null
  }
}

type RespuestaDns = { Status?: number; Answer?: { name?: string; type?: number }[]; Authority?: { name?: string; type?: number }[] }

function leerDns(j: RespuestaDns, dominio: string): "ocupado" | "parece-libre" | null {
  if (j.Status === 3) return "parece-libre"
  const propio = (r: { name?: string; type?: number }) => r.type === 2 && (r.name ?? "").toLowerCase().replace(/\.$/, "") === dominio
  if (j.Status === 0 && [...(j.Answer ?? []), ...(j.Authority ?? [])].some(propio)) return "ocupado"
  return null
}

async function porDns(dominio: string): Promise<"ocupado" | "parece-libre" | null> {
  const servicios: [string, RequestInit | undefined][] = [
    [`https://dns.google/resolve?name=${dominio}&type=NS`, undefined],
    [`https://cloudflare-dns.com/dns-query?name=${dominio}&type=NS`, { headers: { accept: "application/dns-json" } }],
  ]
  for (const [url, init] of servicios) {
    try {
      const r = await traer(url, ESPERA_DNS, init)
      if (!r.ok) continue
      const e = leerDns((await r.json()) as RespuestaDns, dominio)
      if (e) return e
    } catch {
      // Se intenta con el siguiente servicio.
    }
  }
  return null
}

const nunca = new Promise<never>(() => {})

async function revisarGtAhora(dominio: string): Promise<Resultado> {
  const usar = fuentes()
  if (usar.includes("propio")) {
    const e = await porVerificadorPropio(dominio)
    if (e) return { estado: e, fuente: "registro" }
  }
  const dns = usar.includes("dns") ? porDns(dominio) : Promise.resolve(null)
  const registro = usar.includes("registro") ? porRegistro(dominio) : Promise.resolve(null)

  // Lo que llegue primero: la respuesta del registro, o un "ocupado" del DNS (si ya funciona, no está libre).
  const rapido = await Promise.race([
    registro.then((e) => (e ? ({ estado: e, fuente: "registro" } as Resultado) : null)),
    dns.then((e) => (e === "ocupado" ? ({ estado: "ocupado", fuente: "dns" } as Resultado) : nunca)),
  ])
  if (rapido) return rapido
  const e = await dns
  return e ? { estado: e, fuente: "dns" } : { estado: "revisar" }
}

async function revisarComAhora(nombre: string): Promise<Resultado> {
  try {
    const r = await traer(`https://rdap.verisign.com/com/v1/domain/${nombre}.com`, ESPERA_DNS, { headers: { accept: "application/rdap+json" } })
    if (r.status === 404) return { estado: "libre", fuente: "registro" }
    if (r.ok) return { estado: "ocupado", fuente: "registro" }
  } catch {
    // Abajo se intenta con el DNS.
  }
  const e = await porDns(`${nombre}.com`)
  return e ? { estado: e, fuente: "dns" } : { estado: "revisar" }
}

// Cada dominio se revisa una vez por visita; si no se pudo revisar, se vuelve a intentar al buscar otra vez.
const memoria = new Map<string, Promise<Resultado>>()

function recordar(clave: string, revisar: () => Promise<Resultado>) {
  let p = memoria.get(clave)
  if (!p) {
    p = revisar()
    memoria.set(clave, p)
    p.then((r) => r.estado === "revisar" && memoria.delete(clave))
  }
  return p
}

/** Revisa un .gt o .com.gt, por ejemplo "lafonda.com.gt". */
export const revisarGt = (dominio: string) => recordar(dominio, () => revisarGtAhora(dominio))

/** Revisa el .com de un nombre, por ejemplo "lafonda". */
export const revisarCom = (nombre: string) => recordar(`${nombre}.com`, () => revisarComAhora(nombre))
