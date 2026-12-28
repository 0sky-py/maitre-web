import { tope } from "./motor"
import type { Caja, Pantalla } from "./pantalla"

/**
 * Abre un MP4 cuadro por cuadro con el decodificador del propio teléfono o computadora (WebCodecs).
 * Así la película lleva cuatro veces más cuadros que con fotos sueltas y pesa lo mismo, y se puede avanzar,
 * regresar o saltar sin esperas. Los videos salen de herramientas/ con un cuadro completo de cada ocho: con esos y el
 * mapa de movimiento ya se arma cualquier momento, y los demás se abren para que se vea nítido al ir despacio.
 */
type Trozo = { ini: number; tam: number; clave: boolean }
type Indice = { config: VideoDecoderConfig; trozos: Trozo[]; /** Primer cuadro de cada grupo; el último valor es el total. */ grupos: number[] }

/** Lee el índice del MP4: dónde está cada cuadro y con qué se abre. Devuelve null si todavía no ha llegado completo. */
function indice(b: Uint8Array): Indice | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
  type Caja = { n: string; ini: number; fin: number }
  const cajas = (ini: number, fin: number) => {
    const r: Caja[] = []
    for (let p = ini; p + 8 <= fin; ) {
      let t = v.getUint32(p)
      let cab = 8
      if (t === 1 && p + 16 <= fin) {
        t = Number(v.getBigUint64(p + 8))
        cab = 16
      }
      if (t < cab) break
      r.push({ n: String.fromCharCode(...b.subarray(p + 4, p + 8)), ini: p + cab, fin: p + t })
      p += t
    }
    return r
  }
  const dentro = (c: Caja | undefined, ...ruta: string[]): Caja | undefined => ruta.reduce<Caja | undefined>((x, n) => x && cajas(x.ini, x.fin).find((y) => y.n === n), c)
  const moov = cajas(0, b.length).find((c) => c.n === "moov")
  if (!moov || moov.fin > b.length) return null
  const stbl = cajas(moov.ini, moov.fin)
    .filter((c) => c.n === "trak")
    .map((t) => dentro(t, "mdia", "minf", "stbl"))
    .find(Boolean)
  const tabla = (n: string) => dentro(stbl, n)
  const [stsd, stsz, stsc, stss] = ["stsd", "stsz", "stsc", "stss"].map(tabla)
  const stco = tabla("stco")
  const co64 = tabla("co64")
  if (!stsd || !stsz || !stsc || !(stco ?? co64)) throw new Error("MP4 sin índice")

  // La primera entrada describe el video; adentro va la configuración de H.264.
  const e = stsd.ini + 8
  const avcC = cajas(e + 86, e + v.getUint32(e)).find((c) => c.n === "avcC")
  if (!avcC) throw new Error("El video no es H.264")
  const hex = (x: number) => x.toString(16).padStart(2, "0")
  const config: VideoDecoderConfig = {
    codec: `avc1.${hex(b[avcC.ini + 1])}${hex(b[avcC.ini + 2])}${hex(b[avcC.ini + 3])}`,
    codedWidth: v.getUint16(e + 32),
    codedHeight: v.getUint16(e + 34),
    description: b.slice(avcC.ini, avcC.fin),
    optimizeForLatency: true,
  }

  const total = v.getUint32(stsz.ini + 8)
  const fijo = v.getUint32(stsz.ini + 4)
  const enteros = new Set<number>()
  if (stss) for (let i = 0; i < v.getUint32(stss.ini + 4); i++) enteros.add(v.getUint32(stss.ini + 8 + i * 4) - 1)
  const pasos: [number, number][] = []
  for (let i = 0; i < v.getUint32(stsc.ini + 4); i++) pasos.push([v.getUint32(stsc.ini + 8 + i * 12), v.getUint32(stsc.ini + 12 + i * 12)])
  const trozos: Trozo[] = []
  const lugares = (stco ?? co64)!
  for (let c = 0; c < v.getUint32(lugares.ini + 4) && trozos.length < total; c++) {
    let p = stco ? v.getUint32(stco.ini + 8 + c * 4) : Number(v.getBigUint64(co64!.ini + 8 + c * 8))
    let cuantos = 1
    for (const [desde, n] of pasos) if (c + 1 >= desde) cuantos = n
    for (let i = 0; i < cuantos && trozos.length < total; i++) {
      const tam = fijo || v.getUint32(stsz.ini + 12 + trozos.length * 4)
      trozos.push({ ini: p, tam, clave: !stss || enteros.has(trozos.length) })
      p += tam
    }
  }
  const grupos = trozos.flatMap((t, i) => (t.clave ? [i] : []))
  return { config, trozos, grupos: [...grupos, total] }
}

/** Si este navegador puede abrir H.264 cuadro por cuadro. */
export async function puedeVideo() {
  if (typeof VideoDecoder === "undefined") return false
  try {
    return !!(await VideoDecoder.isConfigSupported({ codec: "avc1.640028", codedWidth: 1600, codedHeight: 1000 })).supported
  } catch {
    return false
  }
}

export class Video {
  private b = new Uint8Array(0)
  private hay = 0
  private ix: Indice | null = null
  private dec: VideoDecoder | null = null
  private corte = new AbortController()
  /** Cuadros que ya se mandaron a abrir y todavía no regresan, en orden. */
  private camino: number[] = []
  /** Grupos abiertos completos. */
  private llenos = new Set<number>()
  private f = 0
  private vel = 0
  private hora = 0
  /** Segundos que lleva sin tener listo el cuadro que toca. */
  private tarde = 0
  private vistos: number[] = []
  private fallas = 0
  private empuje = 0
  private vivo = true

  constructor(
    private url: string,
    private pantalla: Pantalla,
    private avisa: () => void,
    private falla: (e: unknown) => void
  ) {}

  async cargar() {
    try {
      const r = await fetch(this.url, { signal: this.corte.signal, priority: "low" })
      if (!r.ok || !r.body) throw new Error(`No se pudo bajar el video: ${r.status}`)
      this.b = new Uint8Array(Number(r.headers.get("content-length")) || 6e6)
      const lector = r.body.getReader()
      for (;;) {
        const { done, value } = await lector.read()
        if (done) break
        if (this.hay + value.length > this.b.length) {
          const mas = new Uint8Array(Math.max(this.b.length * 1.5, this.hay + value.length))
          mas.set(this.b.subarray(0, this.hay))
          this.b = mas
        }
        this.b.set(value, this.hay)
        this.hay += value.length
        this.ix ??= indice(this.b.subarray(0, this.hay))
        this.abrir()
      }
      if (!this.ix) throw new Error("Video sin índice")
    } catch (e) {
      if (this.vivo) this.falla(e)
    }
  }

  /** La pantalla perdió todo lo que tenía guardado: se vuelve a abrir. */
  repite() {
    this.llenos.clear()
    this.vistos = []
    this.abrir()
  }

  private motor() {
    if (this.dec && this.dec.state !== "closed") return this.dec
    this.olvida()
    const cola = this.camino
    const d = new VideoDecoder({
      output: (vf) => {
        // Hay navegadores que regresan los cuadros con el número equivocado, pero siempre en orden: si no cuadra, es el que sigue en la cola.
        const [i] = cola.splice(Math.max(0, cola.indexOf(Math.round(vf.timestamp / 1000))), 1)
        if (cola !== this.camino || i === undefined) vf.close()
        else void this.recibe(i, vf)
      },
      error: (e) => {
        if (cola !== this.camino) return
        // El navegador puede cerrar el decodificador si la pestaña estuvo escondida: se abre otro. Si falla seguido, se usan las fotos.
        this.olvida()
        if (this.vivo && ++this.fallas > 3) this.falla(e)
        else setTimeout(() => this.abrir(), 60)
      },
    })
    d.configure(this.ix!.config)
    this.dec = d
    return d
  }

  /** Suelta el decodificador con lo que llevaba en camino: esos grupos se tienen que abrir otra vez. */
  private olvida() {
    this.camino.forEach((i) => this.llenos.delete(this.grupo(i)))
    this.camino = []
    if (this.dec && this.dec.state !== "closed") this.dec.close()
    this.dec = null
  }

  private async recibe(i: number, vf: VideoFrame) {
    try {
      if (this.vivo) await this.pantalla.pon(i, vf)
      this.fallas = 0
    } catch (e) {
      this.llenos.delete(this.grupo(i))
      if (this.vivo && ++this.fallas > 3) this.falla(e)
    }
    vf.close()
    if (!this.vivo) return this.pantalla.quita(i)
    this.avisa()
    this.abrir()
  }

  private grupo(i: number) {
    const g = this.ix!.grupos
    let a = 0
    let b = g.length - 2
    while (a < b) {
      const m = (a + b + 1) >> 1
      if (g[m] <= i) a = m
      else b = m - 1
    }
    return a
  }

  /** Decide qué abrir según dónde está y hacia dónde va, y suelta lo que quedó lejos. */
  private abrir() {
    const { ix, pantalla } = this
    if (!ix || !this.vivo) return
    const n = ix.grupos.length - 1
    // Se adelanta un poco: lo que se abre ahora se va a ver dentro de unos milisegundos.
    const g = this.grupo(tope(Math.round(this.f + this.vel * 0.025), 0, ix.trozos.length - 1))
    const d = this.vel >= 0 ? 1 : -1
    // Primero, el cuadro completo de este grupo y del que sigue: con esos dos ya se puede dibujar cualquier momento de en medio.
    // Después todos los de este grupo, si va a una velocidad en que se alcanzan a ver y el equipo no viene atrasado.
    const rapidez = Math.abs(this.vel)
    const rapido = rapidez > 110 || (this.tarde > 0.09 && rapidez > 20)
    const claves = [g, g + 1, g + (d > 0 ? 2 : -1), g + 3 * d, g + 4 * d].filter((x) => x >= 0 && x < n)
    const enteros = rapido ? [] : [g, g + d].filter((x) => x >= 0 && x < n)

    const sobra = (x: number) => !enteros.includes(x) && x !== g
    for (const i of pantalla.guardados()) {
      const x = this.grupo(i)
      if (this.vistos.includes(i) || (ix.trozos[i].clave ? Math.abs(x - g) <= 5 : !sobra(x))) continue
      pantalla.quita(i)
      this.llenos.delete(x)
    }
    // Lo que venía en camino ya no sirve: se cancela para atender lo de ahora.
    if (this.camino.length && this.camino.every((i) => Math.abs(this.grupo(i) - g) > 3)) this.olvida()
    const pide = (x: number, completo: boolean) => {
      const ini = ix.grupos[x]
      const fin = completo ? ix.grupos[x + 1] : ini + 1
      const ult = ix.trozos[fin - 1]
      if (this.camino.length > 9 || this.llenos.has(x) || this.camino.includes(fin - 1) || ult.ini + ult.tam > this.hay || (!completo && (pantalla.tiene(ini) || this.camino.includes(ini)))) return
      const dec = this.motor()
      for (let i = ini; i < fin; i++) {
        const t = ix.trozos[i]
        this.camino.push(i)
        dec.decode(new EncodedVideoChunk({ type: t.clave ? "key" : "delta", timestamp: i * 1000, duration: 1000, data: this.b.subarray(t.ini, t.ini + t.tam) }))
      }
      if (completo) this.llenos.add(x)
    }
    try {
      claves.slice(0, 2).forEach((x) => pide(x, false))
      if (enteros.length) pide(enteros[0], true)
      claves.slice(2).forEach((x) => pide(x, false))
      if (enteros.length > 1) pide(enteros[1], true)
    } catch (e) {
      if (++this.fallas > 3) return this.falla(e)
      this.olvida()
    }
    // Algunos decodificadores se guardan los últimos cuadros hasta recibir más: si no llegan, se les pide que los suelten.
    clearTimeout(this.empuje)
    if (this.camino.length) this.empuje = window.setTimeout(() => this.dec?.state === "configured" && this.dec.flush().catch(() => {}), 45)
  }

  /**
   * Dibuja el avance p (0 a 1) en la caja dada, con los dos cuadros más cercanos que estén abiertos.
   * `calma` va de 0 a 1 al detenerse: queda en un cuadro real, sin mezcla.
   */
  dibujar(p: number, c: Caja, calma: number) {
    const { ix, pantalla } = this
    if (!ix) return
    const ult = ix.trozos.length - 1
    const exacto = p * ult
    const f = exacto + (Math.round(exacto) - exacto) * calma
    const ahora = performance.now()
    const dt = Math.min(Math.max(ahora - this.hora, 4), 200) / 1000
    this.vel += ((f - this.f) / dt - this.vel) * Math.min(1, dt / 0.08)
    if (calma === 1) this.vel = 0
    this.hora = ahora
    this.f = f
    let a = Math.floor(f)
    let b = Math.ceil(f)
    this.tarde = pantalla.tiene(a) && pantalla.tiene(b) ? Math.max(0, this.tarde - dt * 0.5) : this.tarde + dt
    while (a >= 0 && !pantalla.tiene(a) && f - a < 24) a--
    while (b <= ult && !pantalla.tiene(b) && b - f < 24) b++
    const hayA = pantalla.tiene(a)
    const hayB = pantalla.tiene(b)
    if (hayA || hayB) {
      if (!hayA) a = b
      if (!hayB) b = a
      this.vistos = [a, b]
      pantalla.pinta(c, tope(f, a, b), a, b, b > a ? tope((f - a) / (b - a)) : 0)
    } else if (this.vistos.length) pantalla.pinta(c, this.vistos[0], this.vistos[0], this.vistos[0], 0)
    this.abrir()
  }

  parar() {
    this.vivo = false
    this.corte.abort()
    clearTimeout(this.empuje)
    if (this.ix) this.olvida()
  }
}
