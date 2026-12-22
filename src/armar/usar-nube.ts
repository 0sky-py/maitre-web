import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react"

import { ErrorNube, guardarPagina, reemplazarFotos, subirFotos, traerPagina, type PaginaNube } from "@/nube/api"
import type { Guardado, Sitio } from "./tipos"

export type EstadoNube = "apagado" | "guardando" | "guardado" | "sin-conexion" | "conflicto" | "error"

/** Huella corta del contenido, para saber si hay algo nuevo que guardar. */
export function huella(s: Sitio, menuEditado?: boolean) {
  const t = JSON.stringify([s, !!menuEditado])
  let a = 0xdeadbeef
  let b = 0x41c6ce57
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i)
    a = Math.imul(a ^ c, 2654435761)
    b = Math.imul(b ^ c, 1597334677)
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36) + t.length.toString(36)
}

/** Una página de la cuenta, lista para abrirla en el armador. */
export function deNube(p: PaginaNube, dueno: string, idLocal = p.id): Guardado {
  const { id, version, estado, plan, direccion, pendiente, actualizado } = p
  return {
    id: idLocal,
    sitio: p.sitio,
    paso: p.paso,
    menuEditado: p.menuEditado,
    actualizado,
    nube: { id, version, estado, plan, direccion, pendiente, actualizado, dueno, huella: huella(p.sitio, p.menuEditado) },
  }
}

/**
 * Guarda la página abierta en la cuenta, un momento después de cada cambio. El dispositivo siempre
 * tiene su copia: si no hay conexión, se sigue armando y se sube cuando vuelve.
 */
export function useNube(g: Guardado | null, setG: Dispatch<SetStateAction<Guardado | null>>, paso: number, uid: string | undefined, admin: boolean) {
  const [estado, setEstado] = useState<EstadoNube>("apagado")
  const [detalle, setDetalle] = useState("")
  const [revisada, setRevisada] = useState("")
  const [intento, setIntento] = useState(0)
  const actual = useRef({ g, paso })
  actual.current = { g, paso }
  const ocupado = useRef(false)
  const idNuevo = useRef<Record<string, string>>({})

  const toca = !!g && !!uid && !g.soloAqui && (g.nube ? g.nube.dueno === uid || admin : !!g.sitio.nombre.trim())
  const llave = g && uid ? `${g.id}:${uid}` : ""

  // Al abrir una página que ya está en la cuenta, primero se mira si cambió en otro dispositivo.
  useEffect(() => {
    if (!toca || !g || !uid || revisada === llave) return
    if (!g.nube) {
      setRevisada(llave)
      return
    }
    let vivo = true
    traerPagina(g.nube.id, admin)
      .then((remota) => {
        const a = actual.current.g
        if (!vivo || !a?.nube || a.id !== g.id) return
        if (!remota) setG({ ...a, nube: undefined, soloAqui: true })
        else if (remota.version !== a.nube.version) {
          const sinTocar = huella(a.sitio, a.menuEditado) === a.nube.huella
          if (sinTocar) {
            setG(deNube(remota, a.nube.dueno, a.id))
            setEstado("guardado")
          } else setEstado("conflicto")
        } else {
          const { estado, plan, direccion, pendiente } = remota
          setG({ ...a, nube: { ...a.nube, estado, plan, direccion, pendiente } })
          setEstado("guardado")
        }
        setRevisada(llave)
      })
      .catch(() => {
        if (!vivo) return
        setEstado("sin-conexion")
        window.setTimeout(() => vivo && setIntento((n) => n + 1), 10000)
      })
    return () => {
      vivo = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toca, llave, revisada, intento])

  const guardar = useCallback(
    async (encima = false): Promise<boolean> => {
      const { g: a, paso: p } = actual.current
      if (!a || !uid || ocupado.current) return false
      ocupado.current = true
      setEstado("guardando")
      try {
        const id = a.nube?.id ?? (idNuevo.current[a.id] ??= crypto.randomUUID())
        const cambios = await subirFotos(a.sitio, uid, id)
        const sitio = reemplazarFotos(a.sitio, cambios)
        const ficha = await guardarPagina(id, sitio, encima ? null : (a.nube?.version ?? null), p, !!a.menuEditado)
        const nubeNueva = { ...ficha, dueno: a.nube?.dueno ?? uid, huella: huella(sitio, a.menuEditado) }
        setG((prev) => (prev && prev.id === a.id ? { ...prev, soloAqui: undefined, sitio: reemplazarFotos(prev.sitio, cambios), nube: nubeNueva } : prev))
        setEstado("guardado")
        return true
      } catch (e) {
        const codigo = e instanceof ErrorNube ? e.codigo : "conexion"
        setDetalle(e instanceof Error ? e.message : "")
        setEstado(codigo === "conflicto" ? "conflicto" : codigo === "conexion" ? "sin-conexion" : "error")
        return false
      } finally {
        ocupado.current = false
      }
    },
    [uid, setG]
  )

  const h = g ? huella(g.sitio, g.menuEditado) : ""
  const sucio = toca && revisada === llave && estado !== "conflicto" && h !== g?.nube?.huella
  useEffect(() => {
    if (!sucio || estado === "guardando") return
    const t = window.setTimeout(() => void guardar(), estado === "sin-conexion" || estado === "error" ? 8000 : 1200)
    return () => window.clearTimeout(t)
  }, [sucio, h, estado, guardar])

  // Cuando vuelve el internet, se intenta de inmediato.
  useEffect(() => {
    const volver = () => {
      setIntento((n) => n + 1)
      setEstado((e) => (e === "sin-conexion" ? "apagado" : e))
    }
    window.addEventListener("online", volver)
    return () => window.removeEventListener("online", volver)
  }, [])

  const usarReciente = async () => {
    const a = actual.current.g
    if (!a?.nube) return
    try {
      const remota = await traerPagina(a.nube.id, admin)
      if (remota) setG(deNube(remota, a.nube.dueno, a.id))
      setEstado("guardado")
    } catch {
      setEstado("sin-conexion")
    }
  }

  return { estado: toca ? estado : ("apagado" as EstadoNube), detalle, sucio, guardar, usarReciente, quedarme: () => guardar(true) }
}
