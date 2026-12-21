// Verificador de dominios .gt y .com.gt para el armador de Maître.
// Corre gratis en Cloudflare Workers: consulta el registro oficial de Guatemala (www.gt)
// y responde { dominio, estado } con estado "libre", "ocupado" o "desconocido".
//
// Cómo publicarlo:
// 1. Entra a dash.cloudflare.com > Workers & Pages > Create > Create Worker.
// 2. Ponle un nombre, por ejemplo maitre-dominios, y toca Deploy. Luego toca Edit code.
// 3. Borra el código que trae, pega este archivo completo y toca Deploy.
// 4. Copia la dirección que te da (https://maitre-dominios.TU-USUARIO.workers.dev)
//    y pégala en public/config.js, en verificadorDominios.
//
// Si conectas un dominio propio a la página (por ejemplo maitre.gt), agrégalo en PERMITIDOS.

const PERMITIDOS = ["https://0sky-py.github.io", "https://maitre.gt", "https://www.maitre.gt"]

const ACENTOS = { "&aacute;": "á", "&eacute;": "é", "&iacute;": "í", "&oacute;": "ó", "&uacute;": "ú", "&#225;": "á", "&#243;": "ó" }

export function leerRegistro(html) {
  const texto = html.replace(/&(?:[aeiou]acute|#225|#243);/g, (m) => ACENTOS[m] || m)
  if (!/Información del Nombre de Dominio|Domain Name Information/i.test(texto)) return "desconocido"
  if (/no\s+está\s+registrado|is\s+not\s+registered/i.test(texto)) return "libre"
  if (/Expiración|Organización\s+Titular|Servidores|\bACTIVO\b|\bRESERVADO\b|Expiration|Registrant/i.test(texto)) return "ocupado"
  return "desconocido"
}

export default {
  async fetch(request) {
    const origen = request.headers.get("origin") || ""
    const cabeceras = {
      "access-control-allow-origin": PERMITIDOS.includes(origen) ? origen : PERMITIDOS[0],
      vary: "origin",
      "content-type": "application/json; charset=utf-8",
    }
    const dominio = (new URL(request.url).searchParams.get("d") || "").trim().toLowerCase()
    if (!/^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?\.(?:com\.)?gt$/.test(dominio)) {
      return new Response(JSON.stringify({ error: "Escribe un dominio .gt o .com.gt" }), { status: 400, headers: cabeceras })
    }
    try {
      // El registro se consulta como máximo una vez cada 10 minutos por dominio.
      const r = await fetch(`https://www.gt/sitio/whois.php?dn=${dominio}.&lang=es`, { cf: { cacheTtl: 600, cacheEverything: true } })
      const estado = r.ok ? leerRegistro(await r.text()) : "desconocido"
      return new Response(JSON.stringify({ dominio, estado }), { headers: cabeceras })
    } catch {
      return new Response(JSON.stringify({ dominio, estado: "desconocido" }), { status: 502, headers: cabeceras })
    }
  },
}
