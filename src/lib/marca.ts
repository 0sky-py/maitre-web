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
