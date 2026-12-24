import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { defineConfig, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

// Los archivos de public/ (config.js, demo.js, demo.css y datos/) no cambian de nombre al publicarse, y el
// navegador los guarda unos minutos. Se les agrega ?v=huella para que una página nueva nunca use uno viejo.
function versiones(): Plugin {
  const raiz = path.resolve(import.meta.dirname, "dist")
  return {
    name: "maitre-versiones",
    apply: "build",
    closeBundle() {
      const paginas = fs.readdirSync(raiz, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".html"))
      for (const pagina of paginas) {
        const ruta = path.join(raiz, pagina)
        const html = fs.readFileSync(ruta, "utf8")
        const nuevo = html.replace(/(src|href)="((?:\.{1,2}\/)*(?:config\.js|demo\.js|demo\.css|datos\/\w+\.js))"/g, (todo, attr, rel) => {
          const archivo = path.resolve(path.dirname(ruta), rel)
          if (!fs.existsSync(archivo)) return todo
          return `${attr}="${rel}?v=${createHash("sha256").update(fs.readFileSync(archivo)).digest("hex").slice(0, 8)}"`
        })
        if (nuevo !== html) fs.writeFileSync(ruta, nuevo)
      }
    },
  }
}

// base "./" hace que funcione igual en GitHub Pages (/nombre-del-repo/) y en un dominio propio.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), versiones()],
  define: { __VERSION__: JSON.stringify(Date.now().toString(36)) },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  // Páginas: la de Maître (index.html), el armador (armar/), las cuentas (cuenta/) y los textos legales (legal/).
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, "index.html"),
        cuenta: path.resolve(import.meta.dirname, "cuenta/index.html"),
        legal: path.resolve(import.meta.dirname, "legal/index.html"),
        armar: path.resolve(import.meta.dirname, "armar/index.html"),
        titanio: path.resolve(import.meta.dirname, "demos/titanio.html"),
        silicio: path.resolve(import.meta.dirname, "demos/silicio.html"),
      },
    },
  },
})
