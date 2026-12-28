import { useEffect, useState } from "react"

import { decodificar } from "@/armar/enlace"
import { TIPO, deRopa, normalizar } from "@/armar/normalizar"
import type { DatosPlantilla, PlantillaId, Sitio } from "@/armar/tipos"
import { numeroWa } from "./util"

// De dónde sale la tienda que se está viendo:
//   demo      el ejemplo de la plantilla
//   editor    la vista previa dentro del armador (los datos llegan por mensaje)
//   local     una página guardada en este navegador (?sitio=)
//   enlace    una página que viaja comprimida en el enlace (#c=)
//   borrador  el borrador guardado en la cuenta (?v=)
//   publica   la página publicada (?s=), la única que no completa nada con el ejemplo
export type Origen = { tipo: "demo" | "editor" | "borrador" } | { tipo: "local"; id: string } | { tipo: "enlace"; c: string } | { tipo: "publica"; dir: string }

export type Carga =
  | { fase: "cargando" }
  | { fase: "aviso"; titulo: string; texto: string; reintentar?: boolean }
  | { fase: "listo"; sitio: Sitio; origen: Origen; vista: boolean }

/** En el armador lo que falta se ve con el ejemplo; en la página publicada, simplemente no aparece. */
export function completar(s: Sitio, P: DatosPlantilla, publica: boolean): Sitio {
  const b = P.sitio
  const o = <K extends "eslogan" | "direccion" | "referencia">(k: K) => s[k].trim() || (publica ? "" : (b[k] ?? ""))
  return {
    ...s,
    paleta: P.paletas.some((p) => p.id === s.paleta) ? s.paleta : P.paletas[0].id,
    nombre: s.nombre.trim() || (publica ? "Tienda" : b.nombre),
    eslogan: o("eslogan"),
    direccion: o("direccion"),
    referencia: s.direccion.trim() ? s.referencia : o("referencia"),
    whatsapp: numeroWa(s.whatsapp),
    aviso: s.aviso ?? (publica ? "" : b.aviso),
    laminas: s.laminas ?? (publica ? [] : b.laminas),
    razones: s.razones ?? (publica ? [] : b.razones),
    ...(deRopa(s) ? deRopaCon(s, b, publica) : {}),
    menu: s.menu.length ? s.menu : [{ id: "productos", nombre: "Productos", items: [] }],
  }
}

/** Un look del ejemplo solo sirve mientras existan los productos que tiene marcados. */
function deRopaCon(s: Sitio, b: Sitio, publica: boolean): Partial<Sitio> {
  const ids = new Set(s.menu.flatMap((c) => c.items.map((i) => i.id)))
  return {
    looks: s.looks ?? (publica ? [] : (b.looks ?? []).filter((l) => l.puntos.some((q) => ids.has(q.p)))),
    guias: s.guias ?? (publica ? [] : b.guias),
    estreno: s.estreno !== undefined ? s.estreno : publica ? null : b.estreno,
  }
}

async function llamar(fn: string, args: Record<string, unknown>) {
  const base = String(window.CONFIG?.supabaseUrl ?? "").replace(/\/+$/, "")
  const r = await fetch(`${base}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: String(window.CONFIG?.supabaseKey ?? ""), "content-type": "application/json" },
    body: JSON.stringify(args),
  })
  // 400: la dirección o el código llegó cortado. No es un problema de conexión.
  if (r.status === 400) return null
  if (!r.ok) throw new Error(`error ${r.status}`)
  return r.json()
}

export function useCarga(id: PlantillaId): Carga {
  const [c, setC] = useState<Carga>({ fase: "cargando" })

  useEffect(() => {
    const P = window.MaitrePlantillas?.[id]
    if (!P) {
      setC({ fase: "aviso", titulo: "No se pudo cargar la página", texto: "Revisa tu conexión a internet e inténtalo de nuevo.", reintentar: true })
      return
    }
    const vista = location.hash.startsWith("#vista")
    const abrir = (x: unknown, origen: Origen) => {
      const s = normalizar(x)
      if (!s) throw new Error("datos inválidos")
      if (s.plantilla !== id) {
        location.replace(`${s.plantilla}.html${location.search}${location.hash}`)
        return
      }
      setC({ fase: "listo", sitio: completar(s, P, origen.tipo === "publica"), origen, vista })
    }
    const demo = () => abrir(P.sitio, { tipo: "demo" })

    // Los cambios del armador llegan por mensaje.
    const mensaje = (e: MessageEvent) => {
      const d = e.data as { type?: string; sitio?: unknown } | null
      if (e.origin === location.origin && d?.type === "maitre-sitio") abrir(d.sitio, { tipo: "editor" })
    }
    addEventListener("message", mensaje)

    const q = new URLSearchParams(location.search)
    const dir = q.get("s")
    const borrador = q.get("v")
    const guardado = q.get("sitio")
    const enlace = location.hash.match(/[#&]c=([jz][A-Za-z0-9_-]+)/)

    if (dir || borrador) {
      const traer = async () => {
        let datos: unknown = null
        if (dir) {
          const clave = `maitre-r:${dir}`
          try {
            datos = JSON.parse(sessionStorage.getItem(clave) ?? "null")
            sessionStorage.removeItem(clave)
          } catch {
            /* sin almacenamiento: se pide otra vez */
          }
          datos ??= await llamar("ver_pagina", { p_direccion: dir })
        } else datos = await llamar("ver_borrador", { p_id: borrador })
        if (!datos) {
          setC({
            fase: "aviso",
            titulo: "Esta página no está disponible",
            texto: dir ? "Revisa que la dirección esté bien escrita, o pregúntale al negocio." : "El enlace llegó incompleto o ya no existe.",
          })
          return
        }
        const p = (datos as { plantilla?: PlantillaId }).plantilla
        if (p && p in TIPO && p !== id) {
          location.replace(`${p}.html${location.search}${location.hash}`)
          return
        }
        abrir(datos, dir ? { tipo: "publica", dir } : { tipo: "borrador" })
        // La dirección que ve el cliente es la corta: /r/?mitienda
        if (dir) history.replaceState(history.state, "", `../r/?${encodeURIComponent(dir)}${location.hash}`)
      }
      traer().catch(() => setC({ fase: "aviso", titulo: "No se pudo cargar la página", texto: "Revisa tu conexión a internet e inténtalo de nuevo.", reintentar: true }))
    } else if (enlace) {
      decodificar(enlace[1])
        .then((x) => abrir(x, { tipo: "enlace", c: enlace[1] }))
        .catch(demo)
    } else if (guardado) {
      try {
        const g = JSON.parse(localStorage.getItem("maitre-sitios") || "{}")[guardado]
        if (g?.sitio) abrir(g.sitio, { tipo: "local", id: guardado })
        else demo()
      } catch {
        demo()
      }
    } else if (location.hash.startsWith("#vista-editor")) {
      // Espera los datos del armador; si no llegan, muestra el ejemplo.
      const t = setTimeout(() => setC((x) => (x.fase === "cargando" ? { fase: "listo", sitio: completar(normalizar(P.sitio)!, P, false), origen: { tipo: "editor" }, vista } : x)), 2500)
      return () => {
        clearTimeout(t)
        removeEventListener("message", mensaje)
      }
    } else demo()

    return () => removeEventListener("message", mensaje)
  }, [id])

  return c
}
