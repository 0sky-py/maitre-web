declare global {
  interface Window {
    MAITRE?: { whatsapp?: string; mensaje?: string; verificadorDominios?: string; supabaseUrl?: string; supabaseKey?: string }
  }
}

/** Devuelve el enlace de WhatsApp con el mensaje listo, o null si falta el número en config.js. */
export function waHref(text?: string): string | null {
  const num = String(window.MAITRE?.whatsapp ?? "").replace(/\D/g, "")
  if (!num) return null
  const msg = text ?? window.MAITRE?.mensaje ?? ""
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`
}
