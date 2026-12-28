// Se agrega a la página solo durante la prueba. Anota errores y cómo abre la película, baja sola y manda los resultados.
;(() => {
  const nota = { errores: [], sube: {}, dibujos: 0, tiempos: [], lienzos: [] }
  const falla = (t) => nota.errores.length < 12 && nota.errores.push(String(t).slice(0, 220))
  addEventListener("error", (e) => falla(e.message || (e.target && e.target.src && "no cargó " + e.target.src)), true)
  addEventListener("unhandledrejection", (e) => falla("promesa: " + ((e.reason && e.reason.message) || e.reason)))
  const consola = console.error
  console.error = (...a) => (falla("consola: " + a.join(" ")), consola(...a))
  const abre = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (t, o) {
    const r = abre.call(this, t, o)
    if (t === "webgl2") nota.lienzos.push(r ? "webgl2" : "sin webgl2")
    return r
  }
  if (window.WebGL2RenderingContext) {
    const g = WebGL2RenderingContext.prototype
    const sube = g.texSubImage2D
    g.texSubImage2D = function (...a) {
      const n = a[a.length - 1]?.constructor?.name
      try {
        const r = sube.apply(this, a)
        nota.sube[n] = (nota.sube[n] || 0) + 1
        return r
      } catch (e) {
        nota.sube[n + " falla"] = (nota.sube[n + " falla"] || 0) + 1
        falla(n + ": " + e.message)
        throw e
      }
    }
    const mapa = g.texImage2D
    g.texImage2D = function (...a) {
      const s = a[a.length - 1]
      const r = mapa.apply(this, a)
      nota.mapa = `${s?.width}x${s?.height}, error ${this.getError()}`
      return r
    }
    const lugares = new Map()
    const busca = g.getUniformLocation
    g.getUniformLocation = function (p, n) {
      const l = busca.call(this, p, n)
      if (l) lugares.set(l, n)
      return l
    }
    const v = {}
    for (const k of ["uniform1i", "uniform1f"]) {
      const o = g[k]
      g[k] = function (l, x) {
        if (lugares.has(l)) v[lugares.get(l)] = x
        return o.call(this, l, x)
      }
    }
    const pinta = g.drawArrays
    g.drawArrays = function (...a) {
      nota.dibujos++
      nota.ultimo = [v.ia, v.ib, +(v.f ?? 0).toFixed(2), +(v.k ?? 0).toFixed(2)]
      ;(nota.camino ??= []).push(nota.ultimo[2])
      return pinta.apply(this, a)
    }
  }
  if (window.VideoDecoder) {
    const D = window.VideoDecoder
    window.VideoDecoder = class extends D {
      constructor(o) {
        super({ output: (f) => (nota.tiempos.length < 40 && nota.tiempos.push(Math.round(f.timestamp / 1000)), o.output(f)), error: (e) => (falla("decodificador: " + e.message), o.error(e)) })
      }
    }
  } else nota.sinVideo = true
  const espera = (ms) => new Promise((r) => setTimeout(r, ms))
  const manda = (ruta, x) => fetch(ruta, { method: "POST", body: JSON.stringify(x) }).catch(() => {})
  addEventListener("load", async () => {
    await espera(2000)
    const donde = new URLSearchParams(location.search).get("prueba")
    const s = document.querySelector(donde.startsWith("#") ? donde : "#" + donde)
    if (!s) return manda("/listo", { error: "no existe " + donde })
    const y = s.getBoundingClientRect().top + scrollY
    const largo = Math.max(0, s.offsetHeight - innerHeight)
    scrollTo({ top: Math.max(0, y - innerHeight * 0.4), behavior: "instant" })
    await espera(5000)
    const paradas = donde === "root" ? [0, 0.33, 0.62] : largo > innerHeight ? [0.33, 0.62] : [0]
    const extra = () => ({ ...nota, camino: undefined, ancho: innerWidth, desborde: document.documentElement.scrollWidth - innerWidth, dpr: devicePixelRatio, agente: navigator.userAgent.replace(/.*(iPhone OS [\d_]+).*(Version\/[\d.]+).*/, "$1 $2") })
    const sal = { paradas: [] }
    for (const q of paradas) {
      // Baja como con el dedo: rápido y frenando de a poco. Cuenta los latidos y cuánto tarda cada uno.
      const de = scrollY
      const a = y + largo * q
      const L = []
      nota.camino = []
      const t0 = performance.now()
      let u = t0
      await new Promise((ok) => {
        const f = (t) => {
          L.push(t - u)
          u = t
          const k = 1 - Math.exp(-(t - t0) / 300)
          scrollTo({ top: de + (a - de) * Math.min(1, k * 1.004), behavior: "instant" })
          t - t0 < 1900 ? requestAnimationFrame(f) : ok()
        }
        requestAnimationFrame(f)
      })
      await espera(1800)
      L.sort((m, n) => m - n)
      sal.paradas.push({ q, latidos: L.length, mediano: Math.round(L[L.length >> 1]), peor: Math.round(L[L.length - 1]), ultimo: nota.ultimo, frenada: nota.camino.slice(-14) })
      // Lo que lleva hasta aquí se manda en cada parada, por si la Mac es lenta y no alcanza a terminar.
      await manda("/foto?" + donde.replace("#", "") + "-" + q, { ...sal, ...extra() })
    }
    manda("/listo", { ...sal, ...extra() })
  })
})()
