import { useState, type FormEvent } from "react"
import { Loader2, MailCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { WaButton } from "@/components/wa-button"
import { Bloque, Campo } from "@/armar/campos"
import { MARCA } from "@/lib/marca"
import { nube } from "@/nube/cliente"

type Modo = "entrar" | "crear" | "olvide"

const vuelta = () => new URL("./", document.baseURI).href

function mensaje(e: { code?: string; message?: string; status?: number }): { texto: string; ayuda?: boolean } {
  const c = `${e.code ?? ""} ${e.message ?? ""}`
  if (/invalid.*credentials/i.test(c)) return { texto: "El correo o la contraseña no coinciden." }
  if (/email_not_confirmed|not confirmed/i.test(c)) return { texto: "Falta confirmar tu correo. Abre el enlace que te enviamos y vuelve a entrar." }
  if (/already/i.test(c)) return { texto: "Ya hay una cuenta con ese correo. Entra con tu contraseña." }
  if (/not_authorized|not authorized/i.test(c)) return { texto: "Todavía no podemos enviarle correos a esa dirección. Escríbenos y te creamos la cuenta.", ayuda: true }
  if (/weak_password|password should/i.test(c)) return { texto: "Esa contraseña es muy fácil de adivinar. Usa una más larga." }
  if (/same_password|different from the old/i.test(c)) return { texto: "Esa ya es tu contraseña. Escribe una nueva." }
  if (/rate_limit|rate limit/i.test(c) || e.status === 429) return { texto: "Hubo muchos intentos seguidos. Espera unos minutos, o escríbenos.", ayuda: true }
  if (/validate_email|invalid.*email|email.*invalid/i.test(c)) return { texto: "Revisa que el correo esté bien escrito." }
  return { texto: "No pudimos conectarnos. Revisa tu internet e inténtalo de nuevo." }
}

export function Entrar({ crear }: { crear: boolean }) {
  const [modo, setModo] = useState<Modo>(crear ? "crear" : "entrar")
  const [correo, setCorreo] = useState("")
  const [clave, setClave] = useState("")
  const [ver, setVer] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState<ReturnType<typeof mensaje> | null>(null)
  const [enviado, setEnviado] = useState<"" | "confirmar" | "olvide">("")

  const ir = (m: Modo) => {
    setModo(m)
    setError(null)
    setEnviado("")
  }

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const email = correo.trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError({ texto: "Escribe tu correo completo, como nombre@gmail.com." })
    if (modo !== "olvide" && clave.length < 8) return setError({ texto: "La contraseña lleva al menos 8 caracteres." })
    setOcupado(true)
    setError(null)
    try {
      if (modo === "entrar") {
        const { error } = await nube().auth.signInWithPassword({ email, password: clave })
        if (error) throw error
      } else if (modo === "crear") {
        const { data, error } = await nube().auth.signUp({ email, password: clave, options: { emailRedirectTo: vuelta() } })
        if (error) throw error
        if (!data.session) {
          if (data.user && data.user.identities?.length === 0) throw { code: "user_already_exists" }
          setEnviado("confirmar")
        }
      } else {
        const { error } = await nube().auth.resetPasswordForEmail(email, { redirectTo: vuelta() })
        if (error) throw error
        setEnviado("olvide")
      }
    } catch (err) {
      setError(mensaje(err as { message?: string }))
    } finally {
      setOcupado(false)
    }
  }

  if (enviado)
    return (
      <Bloque className="justify-items-start">
        <MailCheck className="size-9 text-jade" strokeWidth={1.5} />
        <div className="grid gap-2">
          <h2 className="text-[26px] font-semibold tracking-[-0.03em]">Revisa tu correo</h2>
          <p className="text-muted-foreground">
            {enviado === "confirmar"
              ? `Te enviamos un enlace a ${correo.trim()} para confirmar tu cuenta. Ábrelo y entras de una vez.`
              : `Si hay una cuenta con ${correo.trim()}, te llega un enlace para poner una contraseña nueva.`}
          </p>
          <p className="text-sm text-muted-foreground">¿No aparece? Busca en correo no deseado.</p>
        </div>
        <Button variant="secondary" onClick={() => ir("entrar")}>
          Volver a entrar
        </Button>
      </Bloque>
    )

  return (
    <Bloque>
      {modo !== "olvide" ? (
        <Tabs value={modo} onValueChange={(v) => ir(v as Modo)}>
          <TabsList className="h-11 w-full rounded-full p-1 [&>button]:h-full [&>button]:rounded-full [&>button]:text-[15px]">
            <TabsTrigger value="entrar" aria-controls={undefined}>Entrar</TabsTrigger>
            <TabsTrigger value="crear" aria-controls={undefined}>Crear cuenta</TabsTrigger>
          </TabsList>
        </Tabs>
      ) : (
        <div className="grid gap-1">
          <h2 className="text-[21px] font-semibold tracking-[-0.02em]">Contraseña nueva</h2>
          <p className="text-[15px] text-muted-foreground">Te enviamos un enlace para cambiarla.</p>
        </div>
      )}
      <form className="grid gap-4" onSubmit={enviar} noValidate>
        <Campo etiqueta="Correo">
          {(id) => (
            <Input id={id} name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" value={correo} onChange={(e) => setCorreo(e.target.value)} />
          )}
        </Campo>
        {modo !== "olvide" && (
          <Campo etiqueta="Contraseña" ayuda={modo === "crear" ? "Al menos 8 caracteres." : undefined}>
            {(id) => (
              <div className="relative">
                <Input
                  id={id}
                  name="password"
                  type={ver ? "text" : "password"}
                  autoComplete={modo === "crear" ? "new-password" : "current-password"}
                  value={clave}
                  onChange={(e) => setClave(e.target.value)}
                  className="pr-20"
                />
                <button type="button" onClick={() => setVer(!ver)} className="absolute inset-y-0 right-1 px-3 text-[15px] font-medium text-muted-foreground hover:text-foreground">
                  {ver ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            )}
          </Campo>
        )}
        {error && (
          <div role="alert" className="grid justify-items-start gap-2 text-[15px] font-medium text-destructive">
            {error.texto}
            {error.ayuda && (
              <WaButton size="sm" variant="secondary" message={`Hola, quiero crear mi cuenta en ${MARCA} con el correo ${correo.trim()}.`}>
                Escribir por WhatsApp
              </WaButton>
            )}
          </div>
        )}
        <Button type="submit" size="lg" disabled={ocupado}>
          {ocupado && <Loader2 className="animate-spin" />}
          {modo === "entrar" ? "Entrar" : modo === "crear" ? "Crear cuenta" : "Enviar enlace"}
        </Button>
      </form>
      {modo === "crear" && (
        <p className="text-sm text-muted-foreground">
          Al crear tu cuenta aceptas los{" "}
          <a className="underline underline-offset-4" href="../legal/#terminos">
            términos
          </a>{" "}
          y el{" "}
          <a className="underline underline-offset-4" href="../legal/#privacidad">
            aviso de privacidad
          </a>
          .
        </p>
      )}
      <button type="button" onClick={() => ir(modo === "olvide" ? "entrar" : "olvide")} className="justify-self-start text-[15px] font-medium text-jade underline-offset-4 hover:underline">
        {modo === "olvide" ? "Volver a entrar" : "Olvidé mi contraseña"}
      </button>
    </Bloque>
  )
}

/** Llega desde el enlace del correo "Olvidé mi contraseña". */
export function ClaveNueva({ listo }: { listo: () => void }) {
  const [clave, setClave] = useState("")
  const [error, setError] = useState("")
  const [ocupado, setOcupado] = useState(false)
  return (
    <Bloque titulo="Pon tu contraseña nueva">
      <form
        className="grid gap-4"
        onSubmit={async (e) => {
          e.preventDefault()
          if (clave.length < 8) return setError("La contraseña lleva al menos 8 caracteres.")
          setOcupado(true)
          const { error } = await nube().auth.updateUser({ password: clave })
          setOcupado(false)
          if (error) setError(mensaje(error).texto)
          else listo()
        }}
      >
        <Campo etiqueta="Contraseña nueva" ayuda="Al menos 8 caracteres.">
          {(id) => <Input id={id} type="password" autoComplete="new-password" value={clave} onChange={(e) => setClave(e.target.value)} />}
        </Campo>
        {error && (
          <p role="alert" className="text-[15px] font-medium text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" disabled={ocupado}>
          Guardar contraseña
        </Button>
      </form>
    </Bloque>
  )
}
