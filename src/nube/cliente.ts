import { useEffect, useState } from "react"
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js"

let c: SupabaseClient | null = null

/** true si config.js tiene los datos de Supabase. Sin ellos, el armador sigue funcionando solo en el dispositivo. */
export const hayNube = () => !!(window.CONFIG?.supabaseUrl && window.CONFIG?.supabaseKey)

export function nube(): SupabaseClient {
  c ??= createClient(window.CONFIG!.supabaseUrl!, window.CONFIG!.supabaseKey!, {
    auth: {
      storageKey: "maitre-sesion",
      persistSession: true,
      autoRefreshToken: true,
      // Los enlaces de los correos (confirmar cuenta, contraseña nueva) solo llegan a /cuenta/.
      detectSessionInUrl: /\/cuenta\/(index\.html)?$/.test(location.pathname),
      flowType: "implicit",
    },
  })
  return c
}

export type Cuenta = { lista: boolean; sesion: Session | null; admin: boolean; recuperando: boolean; terminarRecuperar: () => void }

/** La sesión actual. `lista` pasa a true cuando ya se sabe si hay alguien adentro. */
export function useCuenta(): Cuenta {
  const [sesion, setSesion] = useState<Session | null>(null)
  const [lista, setLista] = useState(!hayNube())
  const [admin, setAdmin] = useState(false)
  const [recuperando, setRecuperando] = useState(false)

  useEffect(() => {
    if (!hayNube()) return
    const { data } = nube().auth.onAuthStateChange((evento, s) => {
      setSesion(s)
      setLista(true)
      if (evento === "PASSWORD_RECOVERY") setRecuperando(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const uid = sesion?.user.id
  useEffect(() => {
    setAdmin(false)
    if (!uid) return
    let vivo = true
    nube()
      .rpc("es_admin")
      .then(({ data }) => vivo && setAdmin(data === true))
    return () => {
      vivo = false
    }
  }, [uid])

  return { lista, sesion, admin, recuperando, terminarRecuperar: () => setRecuperando(false) }
}
