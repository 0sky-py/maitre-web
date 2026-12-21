import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

// base "./" hace que funcione igual en GitHub Pages (/nombre-del-repo/) y en un dominio propio.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  // Dos páginas: la de Maître (index.html) y el armador de páginas (armar/index.html).
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, "index.html"),
        armar: path.resolve(import.meta.dirname, "armar/index.html"),
      },
    },
  },
})
