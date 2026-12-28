import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { defineConfig, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

const aqui = import.meta.dirname
const valor = (clave: string) => new RegExp(`\\b${clave}:\\s*"([^"]*)"`).exec(fs.readFileSync(path.resolve(aqui, "public/config.js"), "utf8"))?.[1] ?? ""

// El nombre, la dirección y el WhatsApp se escriben una sola vez, en public/config.js.
// En los HTML van como %MARCA%, %SITIO% y %WHATSAPP%, y aquí se reemplazan.
const marcar = (texto: string) => texto.replaceAll("%MARCA%", valor("marca")).replaceAll("%SITIO%", valor("sitio")).replaceAll("%WHATSAPP%", valor("whatsapp"))

// Los archivos de public/ (config.js, demo.js, demo.css y datos/) no cambian de nombre al publicarse, y el
// navegador los guarda unos minutos. Se les agrega ?v=huella para que una página nueva nunca use uno viejo.
function sitio(): Plugin {
  const raiz = path.resolve(aqui, "dist")
  return {
    name: "sitio",
    transformIndexHtml: { order: "pre", handler: marcar },
    writeBundle: {
      order: "post",
      sequential: true,
      handler() {
        const paginas = fs.readdirSync(raiz, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".html"))
        for (const pagina of paginas) {
          const ruta = path.join(raiz, pagina)
          const html = fs.readFileSync(ruta, "utf8")
          const nuevo = marcar(html).replace(/(src|href)="((?:\.{1,2}\/)*(?:config\.js|demo\.js|demo\.css|datos\/\w+\.js))"/g, (todo, attr, rel) => {
            const archivo = path.resolve(path.dirname(ruta), rel)
            if (!fs.existsSync(archivo)) return todo
            return `${attr}="${rel}?v=${createHash("sha256").update(fs.readFileSync(archivo)).digest("hex").slice(0, 8)}"`
          })
          if (nuevo !== html) fs.writeFileSync(ruta, nuevo)
        }
        for (const suelto of ["sitemap.xml", "robots.txt"]) {
          const ruta = path.join(raiz, suelto)
          fs.writeFileSync(ruta, marcar(fs.readFileSync(ruta, "utf8")))
        }
      },
    },
  }
}

// De cada película se anota su huella, que va en su dirección (si se cambia, nadie sigue viendo la anterior), y cuántos cuadros tiene.
function peliculas() {
  const raiz = path.resolve(aqui, "public/max")
  const videos = fs.readdirSync(raiz, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".mp4"))
  return Object.fromEntries(
    videos.map((f) => {
      const b = fs.readFileSync(path.join(raiz, f))
      const mapa = path.join(raiz, `${f.slice(0, -4)}-mapa.webp`)
      const huella = createHash("sha256").update(b)
      if (fs.existsSync(mapa)) huella.update(fs.readFileSync(mapa))
      // En el índice del MP4, la caja stsz dice cuántos cuadros hay.
      return [f.replaceAll(path.sep, "/").slice(0, -4), { v: huella.digest("hex").slice(0, 8), n: b.readUInt32BE(b.indexOf("stsz") + 12) }]
    })
  )
}

// base "./" hace que funcione igual en GitHub Pages (/nombre-del-repo/) y en un dominio propio.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), sitio()],
  define: { __VERSION__: JSON.stringify(Date.now().toString(36)), __PELIS__: JSON.stringify(peliculas()) },
  resolve: { alias: { "@": path.resolve(aqui, "./src") } },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(aqui, "index.html"),
        armar: path.resolve(aqui, "armar/index.html"),
        cuenta: path.resolve(aqui, "cuenta/index.html"),
        legal: path.resolve(aqui, "legal/index.html"),
        titanio: path.resolve(aqui, "demos/titanio.html"),
        silicio: path.resolve(aqui, "demos/silicio.html"),
        lino: path.resolve(aqui, "demos/lino.html"),
        lona: path.resolve(aqui, "demos/lona.html"),
        seda: path.resolve(aqui, "demos/seda.html"),
        volcan: path.resolve(aqui, "demos/volcan.html"),
        cuarzo: path.resolve(aqui, "demos/cuarzo.html"),
      },
    },
  },
})
