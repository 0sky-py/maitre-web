declare global {
  interface Window {
    SERVIDO?: { whatsapp?: string; mensaje?: string }
  }
}

/** Devuelve el enlace de WhatsApp con el mensaje listo, o null si falta el número en config.js. */
export function waHref(text?: string): string | null {
  const num = String(window.SERVIDO?.whatsapp ?? "").replace(/\D/g, "")
  if (!num) return null
  const msg = text ?? window.SERVIDO?.mensaje ?? ""
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`
}
