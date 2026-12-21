// Dominios: el .com se revisa en línea (el registro de .com responde desde el navegador).
// El registro .gt no tiene esa consulta abierta, así que se revisa en su propia página.

export const PRECIOS_GT = { gt: "US$40 al año", comgt: "US$20 al año" }

/** "La Fonda de Doña Ana" → "lafondadedonaana" */
export function nombreDominio(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "y")
    .replace(/[^a-z0-9-]+/g, "")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
}

export const valido = (n: string) => /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/.test(n)

export type Estado = "libre" | "ocupado" | "revisar" | "cargando"

export async function revisarCom(nombre: string, signal?: AbortSignal): Promise<Estado> {
  try {
    const r = await fetch(`https://rdap.verisign.com/com/v1/domain/${nombre}.com`, {
      headers: { accept: "application/rdap+json" },
      signal,
    })
    if (r.status === 404) return "libre"
    if (r.ok) return "ocupado"
    return "revisar"
  } catch {
    return "revisar"
  }
}

/** Página del registro oficial de Guatemala que dice si el dominio está registrado. */
export const urlRegistroGt = (dominio: string) => `https://www.gt/sitio/whois.php?dn=${encodeURIComponent(dominio)}.&lang=es`
