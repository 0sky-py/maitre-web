import { tope } from "./motor"

/**
 * Abre un MP4 cuadro por cuadro con el decodificador del propio teléfono o computadora (WebCodecs).
 * Así la película lleva cuatro veces más cuadros que con fotos sueltas y pesa lo mismo, y se puede avanzar,
 * regresar o saltar sin esperas. Los videos salen de herramientas/ con un cuadro completo de cada ocho.
 */
type Trozo = { ini: number; tam: number; clave: boolean }
type Indice = { config: VideoDecoderConfig; trozos: Trozo[]; /** Primer cuadro de cada grupo; el último valor es el total. */ grupos: number[] }
type Cuadro = ImageBitmap | HTMLCanvasElement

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
  private cuadros = new Map<number, Cuadro>()
  /** Cuadros que ya se mandaron a abrir y todavía no regresan. */
  private camino = new Set<number>()
  /** Grupos abiertos completos. */
  private llenos = new Set<number>()
  private f = 0
  private vel = 0
  private hora = 0
  /** Segundos que lleva sin tener listo el cuadro que toca. */
  private tarde = 0
  private ultimo = -1
  private fallas = 0
  private empuje = 0
  private vivo = true

  constructor(
    private url: string,
    private avisa: () => void,
    private falla: (e: unknown) => void,
    /** Cuántos grupos de ocho cuadros se guardan abiertos: más es más fluido, pero usa más memoria. */
    private cupo = 4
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

  private motor() {
    if (this.dec && this.dec.state !== "closed") return this.dec
    this.olvida()
    const d = new VideoDecoder({
      output: (vf) => void this.recibe(vf),
      error: (e) => {
        // El navegador puede cerrar el decodificador si la pestaña estuvo escondida: se abre otro. Si falla seguido, se usan las fotos.
        this.dec = null
        this.olvida()
        if (this.vivo && ++this.fallas > 3) this.falla(e)
        else setTimeout(() => this.abrir(), 60)
      },
    })
    d.configure(this.ix!.config)
    this.dec = d
    return d
  }

  /** Lo que iba en camino no va a llegar: sus grupos se tienen que abrir otra vez. */
  private olvida() {
    this.camino.forEach((i) => this.llenos.delete(this.grupo(i)))
    this.camino.clear()
  }

  private async recibe(vf: VideoFrame) {
    const i = Math.round(vf.timestamp / 1000)
    let c: Cuadro
    try {
      c = await createImageBitmap(vf)
    } catch {
      // Navegadores que no copian el cuadro directo: se dibuja en un lienzo aparte.
      const l = document.createElement("canvas")
      l.width = vf.displayWidth
      l.height = vf.displayHeight
      l.getContext("2d", { alpha: false })!.drawImage(vf, 0, 0)
      c = l
    }
    vf.close()
    this.camino.delete(i)
    if (!this.vivo) return suelta(c)
    const viejo = this.cuadros.get(i)
    if (viejo) suelta(viejo)
    this.cuadros.set(i, c)
    this.fallas = 0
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
    const { ix } = this
    if (!ix || !this.vivo) return
    const n = ix.grupos.length - 1
    // Se adelanta un poco: lo que se abre ahora se va a ver dentro de unos milisegundos.
    const g = this.grupo(tope(Math.round(this.f + this.vel * 0.025), 0, ix.trozos.length - 1))
    const d = this.vel >= 0 ? 1 : -1
    // Muy rápido no da tiempo de ver cada cuadro, y un equipo lento no alcanza a abrirlos todos:
    // en esos casos se abre solo el primero de cada grupo, y la mezcla une uno con otro.
    const rapidez = Math.abs(this.vel)
    const rapido = rapidez > 190 || (this.tarde > 0.09 && rapidez > 30)
    const quiero = (rapido ? [g, g + d, g + 2 * d, g - d, g + 3 * d] : [g, g + d, g - d, g + 2 * d].slice(0, this.cupo)).filter((x) => x >= 0 && x < n)

    for (const [i, c] of this.cuadros) {
      const x = this.grupo(i)
      if (quiero.includes(x) || i === this.ultimo || (this.cuadros.size < this.cupo * 8 && Math.abs(x - g) <= this.cupo)) continue
      suelta(c)
      this.cuadros.delete(i)
      this.llenos.delete(x)
    }
    // Lo que venía en camino ya no sirve: se cancela para atender lo de ahora.
    if (this.camino.size && this.dec && [...this.camino].every((i) => Math.abs(this.grupo(i) - g) > 2)) {
      this.olvida()
      this.dec.reset()
      this.dec.configure(ix.config)
    }
    for (const x of quiero) {
      if (this.camino.size > 9) break
      const ini = ix.grupos[x]
      const fin = rapido ? ini + 1 : ix.grupos[x + 1]
      const ult = ix.trozos[fin - 1]
      if (this.llenos.has(x) || this.camino.has(fin - 1) || ult.ini + ult.tam > this.hay || (rapido && this.cuadros.has(ini))) continue
      const dec = this.motor()
      try {
        for (let i = ini; i < fin; i++) {
          const t = ix.trozos[i]
          this.camino.add(i)
          dec.decode(new EncodedVideoChunk({ type: t.clave ? "key" : "delta", timestamp: i * 1000, duration: 1000, data: this.b.subarray(t.ini, t.ini + t.tam) }))
        }
        if (!rapido) this.llenos.add(x)
      } catch (e) {
        if (++this.fallas > 3) return this.falla(e)
        this.dec = null
        this.olvida()
      }
    }
    // Algunos decodificadores se guardan los últimos cuadros hasta recibir más: si no llegan, se les pide que los suelten.
    clearTimeout(this.empuje)
    if (this.camino.size) this.empuje = window.setTimeout(() => this.dec?.state === "configured" && this.dec.flush().catch(() => {}), 45)
  }

  /**
   * Dibuja el avance p (0 a 1) en la caja dada, mezclando los dos cuadros vecinos.
   * `calma` va de 0 a 1 al detenerse: la mezcla se resuelve en un solo cuadro, para que quede nítido.
   */
  dibujar(ctx: CanvasRenderingContext2D, p: number, x: number, y: number, w: number, h: number, calma: number) {
    if (!this.ix) return false
    const ult = this.ix.trozos.length - 1
    const f = p * ult
    const ahora = performance.now()
    const dt = Math.min(Math.max(ahora - this.hora, 4), 200) / 1000
    this.vel += ((f - this.f) / dt - this.vel) * Math.min(1, dt / 0.08)
    this.hora = ahora
    this.f = f
    let a = Math.floor(f)
    let b = Math.min(a + 1, ult)
    this.tarde = this.cuadros.has(a) || this.cuadros.has(b) ? Math.max(0, this.tarde - dt * 0.5) : this.tarde + dt
    this.abrir()
    while (a >= 0 && !this.cuadros.has(a) && f - a < 20) a--
    while (b <= ult && !this.cuadros.has(b) && b - f < 20) b++
    const A = this.cuadros.get(a)
    const B = this.cuadros.get(b)
    if (!A && !B) {
      const c = this.cuadros.get(this.ultimo)
      if (c) ctx.drawImage(c, x, y, w, h)
      return !!c
    }
    if (A && B && b > a) {
      const r = (f - a) / (b - a)
      const k = r + (Math.round(r) - r) * calma
      this.ultimo = k < 0.5 ? a : b
      if (k < 0.985) ctx.drawImage(A, x, y, w, h)
      if (k > 0.015) {
        if (k < 0.985) ctx.globalAlpha = k
        ctx.drawImage(B, x, y, w, h)
        ctx.globalAlpha = 1
      }
      return true
    }
    this.ultimo = A ? a : b
    ctx.drawImage((A ?? B)!, x, y, w, h)
    return true
  }

  parar() {
    this.vivo = false
    this.corte.abort()
    clearTimeout(this.empuje)
    if (this.dec && this.dec.state !== "closed") this.dec.close()
    this.dec = null
    this.cuadros.forEach(suelta)
    this.cuadros.clear()
  }
}

function suelta(c: Cuadro) {
  if ("close" in c) c.close()
  else c.width = c.height = 0
}
