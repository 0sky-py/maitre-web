declare global {
  interface Window {
    CONFIG?: {
      marca?: string
      whatsapp?: string
      mensaje?: string
      verificadorDominios?: string
      supabaseUrl?: string
      supabaseKey?: string
    }
  }
}

/** El nombre del negocio sale de public/config.js: se cambia ahí y cambia en todas las páginas. */
export const MARCA = window.CONFIG?.marca || "Obsidiana"

/** Dirección de la carpeta principal del sitio, desde cualquier página (config.js siempre está ahí). */
export const RAIZ = new URL(".", document.querySelector<HTMLScriptElement>('script[src*="config.js"]')?.src ?? document.baseURI).href
