/**
 * Donde se guardan y se dibujan los cuadros de una película. Los cuadros se nombran por su lugar en ella (0, 1, 2...).
 *
 * Una película tiene un número fijo de cuadros, y al frenar despacio se notarían uno por uno. Por eso, junto a cada una
 * viene un mapa que dice hacia dónde se mueve cada parte de la imagen entre un cuadro y el siguiente. Con él, la tarjeta
 * gráfica arma cualquier momento de en medio, y el producto se mueve de corrido a cualquier velocidad.
 */
export type Fuente = VideoFrame | HTMLImageElement
export type Caja = { x: number; y: number; w: number; h: number }

export interface Pantalla {
  tiene(i: number): boolean
  guardados(): number[]
  pon(i: number, de: Fuente): void | Promise<void>
  quita(i: number): void
  /** El mapa de movimiento, ya abierto. */
  mapa(de: ImageBitmap): void
  /** Deja el lienzo vacío y a la medida, en píxeles de la página. */
  limpia(w: number, h: number, maximo: number): void
  /** Dibuja el momento `f`, que cae entre los cuadros a y b. `k` es cuánto se ve de b, de 0 a 1. */
  pinta(c: Caja, f: number, a: number, b: number, k: number): void
  /** Aclara lo oscuro sin quemar lo claro: 1 es sin cambio y 3 es mucha luz. Solo con tarjeta gráfica. */
  luz: number
  cierra(): void
}

/** Qué parte de la orilla de arriba y de abajo se desvanece, cuando el cuadro no llega a la orilla de la ventana. */
const ORILLA = 0.09

function mide(c: HTMLCanvasElement, w: number, h: number, maximo: number) {
  const dpr = Math.min(devicePixelRatio || 1, maximo)
  const W = Math.round(w * dpr)
  const H = Math.round(h * dpr)
  if (c.width !== W || c.height !== H) {
    c.width = W
    c.height = H
  }
  return dpr
}

const VERTICES = `#version 300 es
in vec2 q;
uniform vec4 caja;
out vec2 uv;
void main() {
  uv = q;
  vec2 p = caja.xy + q * caja.zw;
  gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.);
}`

const PIXELES = `#version 300 es
precision highp float;
precision highp int;
in vec2 uv;
out vec4 color;
uniform sampler2D A, B, mapa;
uniform int ia, ib, columnas, pasos;
uniform float f, k, luz;
uniform vec2 celda, hoja, alcance, tam, orilla, nivel;

float lee(int n, vec2 p) {
  vec2 o = vec2(n % columnas, n / columnas) * celda;
  return textureLod(mapa, (o + clamp(p * celda, vec2(.5), celda - .5)) / hoja, 0.).r;
}
// Cuánto avanza lo que está en p entre el cuadro j y el siguiente. En el mapa, 128 es quieto y va guardada la raíz.
vec2 mueve(int j, vec2 p) {
  vec2 v = (vec2(lee(j, p), lee(j + pasos, p)) * 255. - 128.) / 127.;
  return v * abs(v) * alcance;
}
float dentro(vec2 p) {
  vec2 d = min(p, 1. - p);
  return clamp(1. + min(d.x, d.y) * 250., 0., 1.);
}
// Catmull-Rom: al ampliar conserva el filo que la mezcla normal de la tarjeta gráfica suaviza.
vec3 toma(sampler2D s, vec2 p) {
  vec2 q = p * tam, c = floor(q - .5) + .5, x = q - c;
  vec2 w0 = x * (-.5 + x * (1. - .5 * x)), w1 = 1. + x * x * (1.5 * x - 2.5), w2 = x * (.5 + x * (2. - 1.5 * x)), w3 = x * x * (.5 * x - .5);
  vec2 w = w1 + w2, m = (c + w2 / w) / tam, a = (c - 1.) / tam, z = (c + 2.) / tam;
  vec4 r = vec4(textureLod(s, m, 0.).rgb, 1.) * w.x * w.y
    + vec4(textureLod(s, vec2(m.x, a.y), 0.).rgb, 1.) * w.x * w0.y + vec4(textureLod(s, vec2(m.x, z.y), 0.).rgb, 1.) * w.x * w3.y
    + vec4(textureLod(s, vec2(a.x, m.y), 0.).rgb, 1.) * w0.x * w.y + vec4(textureLod(s, vec2(z.x, m.y), 0.).rgb, 1.) * w3.x * w.y;
  return clamp(r.rgb / r.a, 0., 1.);
}
void main() {
  vec2 pa = uv, pb = uv;
  float wa = 1. - k, wb = k;
  if (pasos > 0 && ib > ia) {
    int i = clamp(int(floor(f)), ia, ib - 1);
    float t = f - float(i);
    vec2 m = mueve(i, uv);
    m = mueve(i, uv - (t - .5) * m);
    pa -= t * m;
    pb += (1. - t) * m;
    // Si faltan cuadros de en medio, se sigue el camino paso por paso hasta el que sí está. Si falta mucho, con menos detalle.
    bool fino = ib - ia <= 8;
    for (int j = i - 1; j >= ia; j--) pa -= mueve(j, fino ? pa - .5 * mueve(j, pa) : pa);
    for (int j = i + 1; j < ib; j++) pb += mueve(j, fino ? pb + .5 * mueve(j, pb) : pb);
    // Lo que en un cuadro quedó fuera de la imagen se toma del otro.
    float da = dentro(pa), db = dentro(pb);
    if (da + db > .01) {
      wa = max(wa, .001) * da;
      wb = max(wb, .001) * db;
      float s = wa + wb;
      wa /= s;
      wb /= s;
    }
  }
  vec3 c = vec3(0.);
  if (wa > .004) c += wa * toma(A, pa);
  if (wb > .004) c += wb * toma(B, pb);
  c /= (wa > .004 ? wa : 0.) + (wb > .004 ? wb : 0.);
  // Safari abre el blanco del video un poco gris: se empareja para que el cuadro no se note sobre el fondo.
  c = clamp(c * nivel.x + nivel.y, 0., 1.);
  if (luz > 1.) {
    c = 1. - pow(1. - c, vec3(luz));
    // Al aclarar se notan los cuadritos de la compresión: un grano muy fino los disimula, sin tocar el negro del fondo.
    float grano = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
    c += grano * .02 * min(1., (luz - 1.) / 2.) * smoothstep(0., .06, c.g);
  }
  float v = 1.;
  if (orilla.x > 0.) v *= clamp(uv.y / orilla.x, 0., 1.);
  if (orilla.y > 0.) v *= clamp((1. - uv.y) / orilla.y, 0., 1.);
  color = vec4(c * v, v);
}`

const TOPE = 64
/** Mosaicos por renglón en el mapa, según herramientas/movimiento.py. */
const COLUMNAS = { g: 25, c: 40 }

/** Con la tarjeta gráfica (WebGL 2). */
class Grafica implements Pantalla {
  luz = 1
  private cuadros = new Map<number, WebGLTexture>()
  private libres: WebGLTexture[] = []
  private prog: WebGLProgram | null = null
  private u: Record<string, WebGLUniformLocation | null> = {}
  private hoja: WebGLTexture | null = null
  private tamHoja = [1, 1]
  /** Cómo se suben los cuadros: directo del video, o con una copia si este navegador no puede. */
  private copia = false
  private probado = false
  private w = 1
  private h = 1
  private perdida = false

  constructor(
    private c: HTMLCanvasElement,
    private gl: WebGL2RenderingContext,
    private tipo: "g" | "c",
    /** Cuántos cuadros tiene la película. */
    private total: number,
    /** Medida de los cuadros de la película. */
    private medida: [number, number],
    /** El fondo de la película es blanco, y no negro. */
    private claro: boolean,
    /** La tarjeta gráfica soltó todo (pasa en teléfonos al cambiar de aplicación): hay que volver a cargarlo. */
    private alPerder: () => void
  ) {
    c.addEventListener("webglcontextlost", this.pierde)
    c.addEventListener("webglcontextrestored", this.vuelve)
    this.prepara()
  }

  private pierde = (e: Event) => {
    e.preventDefault()
    this.perdida = true
    this.cuadros.clear()
    this.libres = []
    this.hoja = this.prog = null
  }
  private vuelve = () => {
    this.perdida = false
    this.prepara()
    this.alPerder()
  }

  private prepara() {
    const { gl } = this
    const p = gl.createProgram()!
    for (const [tipo, texto] of [[gl.VERTEX_SHADER, VERTICES], [gl.FRAGMENT_SHADER, PIXELES]] as const) {
      const s = gl.createShader(tipo)!
      gl.shaderSource(s, texto)
      gl.compileShader(s)
      gl.attachShader(p, s)
    }
    gl.bindAttribLocation(p, 0, "q")
    gl.linkProgram(p)
    this.prog = p
    this.u = {}
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.clearColor(0, 0, 0, 0)
  }

  /** Si la tarjeta gráfica aceptó el programa. Se pregunta hasta el primer dibujo, para no detener la página mientras lo prepara. */
  private lista() {
    const { gl, prog } = this
    if (!prog || this.perdida || gl.isContextLost()) return false
    if (this.u.caja !== undefined) return true
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`La tarjeta gráfica no aceptó el programa: ${gl.getProgramInfoLog(prog)}`)
    for (const n of ["caja", "A", "B", "mapa", "ia", "ib", "columnas", "pasos", "f", "k", "luz", "celda", "hoja", "alcance", "tam", "orilla", "nivel"]) this.u[n] = gl.getUniformLocation(prog, n)
    gl.useProgram(prog)
    gl.uniform1i(this.u.A, 0)
    gl.uniform1i(this.u.B, 1)
    gl.uniform1i(this.u.mapa, 2)
    gl.uniform1i(this.u.columnas, COLUMNAS[this.tipo])
    gl.uniform2f(this.u.celda, this.tipo === "g" ? 160 : 100, 100)
    gl.uniform2f(this.u.alcance, TOPE / this.medida[0], TOPE / this.medida[1])
    gl.uniform2f(this.u.tam, this.medida[0], this.medida[1])
    if (this.claro) gl.uniform2f(this.u.nivel, 1.0125, 0)
    else gl.uniform2f(this.u.nivel, 1.008, -0.008)
    return true
  }

  private textura() {
    const { gl } = this
    const t = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, t)
    for (const [n, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, n, v)
    return t
  }

  mapa(de: ImageBitmap) {
    const { gl } = this
    if (this.perdida || gl.getParameter(gl.MAX_TEXTURE_SIZE) < Math.max(de.width, de.height)) return
    gl.activeTexture(gl.TEXTURE2)
    this.hoja ??= this.textura()
    gl.bindTexture(gl.TEXTURE_2D, this.hoja)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, de)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4)
    this.tamHoja = [de.width, de.height]
  }

  tiene = (i: number) => this.cuadros.has(i)
  guardados = () => [...this.cuadros.keys()]

  pon(i: number, de: Fuente): void | Promise<void> {
    if (this.perdida) return
    if (this.copia && !(de instanceof HTMLImageElement))
      return copiar(de).then((x) => {
        this.sube(i, x)
        if ("close" in x) x.close()
      })
    try {
      this.sube(i, de)
    } catch (e) {
      if (this.copia || de instanceof HTMLImageElement) throw e
      this.copia = true
      return this.pon(i, de)
    }
  }

  private sube(i: number, de: Fuente | ImageBitmap | HTMLCanvasElement) {
    const { gl } = this
    if (this.perdida) return
    gl.activeTexture(gl.TEXTURE0)
    let t = this.cuadros.get(i) ?? this.libres.pop()
    if (t) gl.bindTexture(gl.TEXTURE_2D, t)
    else {
      t = this.textura()
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, this.medida[0], this.medida[1])
    }
    if (!this.probado) while (gl.getError());
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, de as TexImageSource)
    // Solo la primera vez: hay navegadores que no avisan que no pueden leer el cuadro directo.
    if (!this.probado && gl.getError()) {
      gl.deleteTexture(t)
      throw new Error("No se pudo subir el cuadro")
    }
    this.probado = true
    this.cuadros.set(i, t)
  }

  quita(i: number) {
    const t = this.cuadros.get(i)
    if (!t) return
    this.cuadros.delete(i)
    if (this.libres.length < 6) this.libres.push(t)
    else this.gl.deleteTexture(t)
  }

  limpia(w: number, h: number, maximo: number) {
    mide(this.c, w, h, maximo)
    this.w = w
    this.h = h
    if (this.perdida) return
    this.gl.viewport(0, 0, this.c.width, this.c.height)
    this.gl.clear(this.gl.COLOR_BUFFER_BIT)
  }

  pinta(c: Caja, f: number, a: number, b: number, k: number) {
    const A = this.cuadros.get(a)
    const B = this.cuadros.get(b)
    if ((!A && !B) || !this.lista()) return
    const { gl, u, w, h } = this
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, A ?? B!)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, B ?? A!)
    gl.activeTexture(gl.TEXTURE2)
    gl.bindTexture(gl.TEXTURE_2D, this.hoja)
    gl.uniform4f(u.caja, c.x / w, c.y / h, c.w / w, c.h / h)
    gl.uniform1i(u.ia, a)
    gl.uniform1i(u.ib, A && B ? b : a)
    gl.uniform1i(u.pasos, this.hoja ? this.total - 1 : 0)
    gl.uniform2f(u.hoja, this.tamHoja[0], this.tamHoja[1])
    gl.uniform1f(u.f, f)
    gl.uniform1f(u.k, k)
    gl.uniform1f(u.luz, this.luz)
    gl.uniform2f(u.orilla, c.y > 0 ? ORILLA : 0, c.y + c.h < h ? ORILLA : 0)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  cierra() {
    this.c.removeEventListener("webglcontextlost", this.pierde)
    this.c.removeEventListener("webglcontextrestored", this.vuelve)
    this.cuadros.forEach((t) => this.gl.deleteTexture(t))
    this.libres.forEach((t) => this.gl.deleteTexture(t))
    this.gl.deleteTexture(this.hoja)
    this.gl.deleteProgram(this.prog)
    this.cuadros.clear()
    this.libres = []
  }
}

/** Copia un cuadro del video, para los navegadores que no lo leen directo. */
async function copiar(vf: VideoFrame): Promise<ImageBitmap | HTMLCanvasElement> {
  try {
    return await createImageBitmap(vf)
  } catch {
    const l = document.createElement("canvas")
    l.width = vf.displayWidth
    l.height = vf.displayHeight
    l.getContext("2d", { alpha: false })!.drawImage(vf, 0, 0)
    return l
  }
}

/** Sin tarjeta gráfica: mezcla los dos cuadros vecinos en un lienzo normal. */
class Sencilla implements Pantalla {
  luz = 1
  private cuadros = new Map<number, ImageBitmap | HTMLCanvasElement | HTMLImageElement>()
  private ctx: CanvasRenderingContext2D
  private h = 1

  constructor(
    private c: HTMLCanvasElement,
    private fondo: string
  ) {
    this.ctx = c.getContext("2d")!
  }

  tiene = (i: number) => this.cuadros.has(i)
  guardados = () => [...this.cuadros.keys()]

  pon(i: number, de: Fuente) {
    if (de instanceof HTMLImageElement) return void this.cuadros.set(i, de)
    return copiar(de).then((x) => {
      this.quita(i)
      this.cuadros.set(i, x)
    })
  }
  quita(i: number) {
    const c = this.cuadros.get(i)
    this.cuadros.delete(i)
    if (c && "close" in c) c.close()
  }
  mapa() {}

  limpia(w: number, h: number, maximo: number) {
    const dpr = mide(this.c, w, h, maximo)
    this.h = h
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.ctx.imageSmoothingQuality = "high"
    this.ctx.clearRect(0, 0, w, h)
  }

  pinta(c: Caja, _: number, a: number, b: number, k: number) {
    const { ctx } = this
    const A = this.cuadros.get(a) ?? this.cuadros.get(b)
    const B = this.cuadros.get(b)
    if (!A) return
    if (k < 0.985 || !B) ctx.drawImage(A, c.x, c.y, c.w, c.h)
    if (B && B !== A && k > 0.015) {
      if (k < 0.985) ctx.globalAlpha = k
      ctx.drawImage(B, c.x, c.y, c.w, c.h)
      ctx.globalAlpha = 1
    }
    this.orilla(c.y, 1, c)
    this.orilla(c.y + c.h, -1, c)
  }

  private orilla(y: number, hacia: 1 | -1, c: Caja) {
    if (hacia === 1 ? y <= 0 : y >= this.h) return
    const largo = c.h * ORILLA * hacia
    const g = this.ctx.createLinearGradient(0, y, 0, y + largo)
    g.addColorStop(0, this.fondo)
    g.addColorStop(1, `${this.fondo}00`)
    this.ctx.fillStyle = g
    this.ctx.fillRect(c.x, hacia === 1 ? y - 1 : y + largo - 1, c.w, Math.abs(largo) + 2)
  }

  cierra() {
    this.guardados().forEach((i) => this.quita(i))
  }
}

/** `plana`: sin tarjeta gráfica. También se usa si el equipo solo puede imitarla, porque sería más lento. */
export function abrePantalla(c: HTMLCanvasElement, tipo: "g" | "c", total: number, fondo: string, plana: boolean, alPerder: () => void): Pantalla {
  const gl = plana ? null : c.getContext("webgl2", { antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true })
  return gl ? new Grafica(c, gl, tipo, total, tipo === "g" ? [1600, 1000] : [1000, 1000], /^#f/i.test(fondo), alPerder) : new Sencilla(c, fondo)
}
