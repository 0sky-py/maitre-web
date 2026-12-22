import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

// base "./" hace que funcione igual en GitHub Pages (/nombre-del-repo/) y en un dominio propio.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  // Páginas: la de Maître (index.html), el armador (armar/), las cuentas (cuenta/) y los textos legales (legal/).
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, "index.html"),
        cuenta: path.resolve(import.meta.dirname, "cuenta/index.html"),
        legal: path.resolve(import.meta.dirname, "legal/index.html"),
        armar: path.resolve(import.meta.dirname, "armar/index.html"),
      },
    },
  },
})
