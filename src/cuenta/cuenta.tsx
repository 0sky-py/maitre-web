import { useCallback, useEffect, useState } from "react"
import { AlertCircle, ExternalLink, FilePlus2, Loader2, LogOut, Pencil, QrCode, Trash2, Upload, UserRound } from "lucide-react"
import { toast } from "sonner"

import { borrar, guardar, listar } from "@/armar/almacen"
import { Bloque } from "@/armar/campos"
import { esTienda, infoDe } from "@/armar/plantillas"
import type { Guardado } from "@/armar/tipos"
import { huella } from "@/armar/usar-nube"
import { Logo } from "@/componentes/logo"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { nombrePlan } from "@/data"
import { MARCA } from "@/lib/marca"
import { waHref } from "@/lib/whatsapp"
import { cn } from "@/lib/utils"
import { borrarPagina, conPanel, guardarPagina, misPaginas, pedirPublicacion, publicarCambios, reemplazarFotos, subirFotos, urlBorrador, urlPublica, type EstadoPagina, type PaginaNube } from "@/nube/api"
import { hayNube, nube, useCuenta } from "@/nube/cliente"
import { Admin } from "./admin"
import { ClaveNueva, Entrar } from "./entrar"

const params = new URLSearchParams(location.search)
const ID = /^[a-z0-9-]{4,40}$/

/** A dónde volver después de entrar: la página que se estaba armando. */
function destino() {
  const volver = params.get("volver")
  const abrir = params.get("abrir")
  if (volver && ID.test(volver)) return `../armar/?id=${volver}`
  if (abrir && ID.test(abrir)) return `../armar/?nube=${abrir}`
  return ""
}

export function Cuenta() {
  const { lista, sesion, admin, recuperando, terminarRecuperar } = useCuenta()
  const [saliendo, setSaliendo] = useState(false)
  const irA = sesion && !recuperando && !saliendo ? destino() : ""

  useEffect(() => {
    if (irA) location.replace(irA)
  }, [irA])

  const salir = async () => {
    setSaliendo(true)
    // En un celular prestado no deben quedar las páginas de la cuenta. Lo que no se alcanzó a subir se queda.
    for (const g of listar()) if (g.nube && huella(g.sitio, g.menuEditado) === g.nube.huella) borrar(g.id)
    await nube().auth.signOut({ scope: "local" })
    location.href = "./"
  }

  return (
    <div className="min-h-svh bg-muted">
      <header className="dark sticky top-0 z-40 bg-black/85 text-foreground backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-14 max-w-4xl items-center gap-3 px-4 sm:px-6">
          <Logo href="../" />
          {sesion && (
            <Button variant="secondary" size="sm" onClick={salir} disabled={saliendo} className="ml-auto">
              <LogOut />
              Salir
            </Button>
          )}
        </div>
      </header>
      <main className={cn("mx-auto grid gap-8 px-4 pt-10 pb-24 sm:px-6 sm:pt-16", sesion && !recuperando ? "max-w-4xl" : "max-w-md")}>
        {!hayNube() ? (
          <p>Las cuentas no están configuradas en este sitio.</p>
        ) : !lista || irA ? (
          <p className="flex items-center gap-2 text-muted-foreground" role="status">
            <Loader2 className="size-4 animate-spin" />
            Cargando
          </p>
        ) : recuperando && sesion ? (
          <ClaveNueva
            listo={() => {
              terminarRecuperar()
              toast("Contraseña guardada")
            }}
          />
        ) : !sesion ? (
          <>
            <div className="grid gap-2">
              <h1 className="text-[40px] leading-none font-semibold tracking-[-0.04em] sm:text-[52px]">Tu cuenta</h1>
              <p className="mt-1 text-[19px] leading-snug text-pretty text-muted-foreground">Guarda tu página y cambia tus productos, tus precios y tu horario desde cualquier celular.</p>
            </div>
            <Entrar crear={params.get("crear") === "1"} />
          </>
        ) : (
          <>
            <div className="grid gap-2">
              <h1 className="text-[40px] leading-none font-semibold tracking-[-0.04em] sm:text-[52px]">{admin ? `Panel de ${MARCA}` : "Mis páginas"}</h1>
              <p className="mt-1 flex items-center gap-1.5 text-[15px] break-all text-muted-foreground">
                <UserRound className="size-4 shrink-0" />
                {sesion.user.email}
              </p>
            </div>
            {admin ? (
              <Tabs defaultValue={location.hash === "#mias" ? "mias" : "todas"} className="gap-6">
                <TabsList className="h-11 w-full max-w-md rounded-full bg-foreground/8 p-1 [&>button]:h-full [&>button]:rounded-full [&>button]:text-[15px]">
                  <TabsTrigger value="todas">Todas las páginas</TabsTrigger>
                  <TabsTrigger value="mias">Mis páginas</TabsTrigger>
                </TabsList>
                <TabsContent value="todas">
                  <Admin />
                </TabsContent>
                <TabsContent value="mias">
                  <MisPaginasNube uid={sesion.user.id} />
                </TabsContent>
              </Tabs>
            ) : (
              <MisPaginasNube uid={sesion.user.id} />
            )}
          </>
        )}
      </main>
      <Toaster position="top-center" />
    </div>
  )
}

const ETIQUETA: Record<EstadoPagina, [string, string]> = {
  borrador: ["Borrador", "bg-secondary text-muted-foreground"],
  enviado: ["En revisión", "bg-amber-100 text-amber-900"],
  publicado: ["Publicada", "bg-jade/12 text-jade"],
  pausado: ["En pausa", "bg-secondary text-muted-foreground"],
}

export function Etiqueta({ estado }: { estado: EstadoPagina }) {
  const [t, c] = ETIQUETA[estado]
  return <span className={cn("shrink-0 rounded-full px-3 py-1 text-[13px] font-medium", c)}>{t}</span>
}

export async function bajarQr(p: PaginaNube) {
  if (!p.direccion) return
  try {
    const { descargarQr } = await import("@/nube/qr-pdf")
    await descargarQr(p.sitio.nombre.trim() || "Nuestra página", urlPublica(p.direccion), esTienda(p.sitio))
  } catch {
    toast("No se pudo crear el PDF", { description: "Revisa tu conexión e inténtalo de nuevo." })
  }
}

export const fecha = (iso: string) => new Date(iso).toLocaleDateString("es-GT", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })

function MisPaginasNube({ uid }: { uid: string }) {
  const [paginas, setPaginas] = useState<PaginaNube[] | null>(null)
  const [error, setError] = useState("")
  const [locales, setLocales] = useState<Guardado[]>(() => listar().filter((g) => !g.nube))
  const [ocupada, setOcupada] = useState("")

  const cargar = useCallback(() => {
    setError("")
    misPaginas()
      .then(setPaginas)
      .catch((e: Error) => setError(e.message))
  }, [])
  useEffect(cargar, [cargar])

  const hacer = async (id: string, fn: () => Promise<unknown>, listo: string) => {
    setOcupada(id)
    try {
      await fn()
      toast(listo)
      cargar()
    } catch (e) {
      toast("No se pudo", { description: (e as Error).message })
    } finally {
      setOcupada("")
    }
  }

  const subir = (g: Guardado) =>
    hacer(
      g.id,
      async () => {
        const id = crypto.randomUUID()
        const sitio = reemplazarFotos(g.sitio, await subirFotos(g.sitio, uid, id))
        const ficha = await guardarPagina(id, sitio, null, g.paso, !!g.menuEditado)
        guardar({ ...g, sitio, soloAqui: undefined, nube: { ...ficha, dueno: uid, huella: huella(sitio, g.menuEditado) } })
        setLocales(listar().filter((x) => !x.nube))
      },
      "Guardada en tu cuenta"
    )

  return (
    <div className="grid gap-4">
      {error && (
        <Bloque>
          <p className="flex items-center gap-2 text-sm font-medium">
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </p>
          <Button variant="secondary" className="justify-self-start" onClick={cargar}>
            Intentar de nuevo
          </Button>
        </Bloque>
      )}
      {!paginas && !error && (
        <p className="flex items-center gap-2 text-muted-foreground" role="status">
          <Loader2 className="size-4 animate-spin" />
          Cargando tus páginas
        </p>
      )}
      {paginas?.length === 0 && locales.length === 0 && (
        <Bloque titulo="Arma tu primera página" ayuda="Elige una plantilla, escribe tus productos y mira cómo queda en el celular. Se guarda aquí sola.">
          <Button asChild size="lg" className="justify-self-start">
            <a href="../armar/">Empezar</a>
          </Button>
        </Bloque>
      )}
      {paginas?.map((p) => (
        <Tarjeta key={p.id} p={p} ocupada={ocupada === p.id} hacer={hacer} />
      ))}
      {locales.length > 0 && (
        <Bloque titulo="Solo en este dispositivo" ayuda="Guárdalas en tu cuenta para abrirlas desde cualquier parte.">
          <ul className="grid gap-3">
            {locales.map((g) => (
              <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted p-4">
                <span className="min-w-0">
                  <span className="block font-semibold break-words">{g.sitio.nombre.trim() || "Sin nombre"}</span>
                  <span className="text-sm text-muted-foreground">{infoDe(g.sitio.plantilla).nombre}</span>
                </span>
                <Button size="sm" onClick={() => void subir(g)} disabled={!!ocupada}>
                  {ocupada === g.id ? <Loader2 className="animate-spin" /> : <Upload />}
                  Guardar en mi cuenta
                </Button>
              </li>
            ))}
          </ul>
        </Bloque>
      )}
      {(paginas?.length ?? 0) + locales.length > 0 && (
      <Button asChild size="lg" variant="secondary" className="justify-self-start bg-card hover:bg-secondary">
        <a href="../armar/">
          <FilePlus2 />
          Armar una página nueva
        </a>
      </Button>
      )}
    </div>
  )
}

function Tarjeta({ p, ocupada, hacer }: { p: PaginaNube; ocupada: boolean; hacer: (id: string, fn: () => Promise<unknown>, listo: string) => Promise<void> }) {
  const nombre = p.sitio.nombre.trim() || "Sin nombre"
  const publicada = p.estado === "publicado" && !!p.direccion
  const panel = conPanel(p.plan)
  const pedir = waHref(`Hola, hice cambios en la página de ${nombre} y quiero que los publiquen.\n\nVista previa: ${urlBorrador(p.sitio, p.id)}`)
  return (
    <Bloque>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[26px] leading-tight font-semibold tracking-[-0.03em] break-words">{nombre}</h2>
          <p className="mt-1 text-[15px] text-muted-foreground">
            {infoDe(p.sitio.plantilla).nombre}
            {p.plan ? `, plan ${nombrePlan(p.plan)}` : ""}. Editada el {fecha(p.actualizado)}
          </p>
        </div>
        <Etiqueta estado={p.estado} />
      </div>
      {publicada && (
        <a href={urlPublica(p.direccion!)} target="_blank" rel="noopener" className="flex items-center gap-1.5 text-[15px] font-medium break-all text-jade underline-offset-4 hover:underline">
          {(p.dominio ?? urlPublica(p.direccion!)).replace(/^https?:\/\//, "")}
          <ExternalLink className="size-3.5 shrink-0" />
        </a>
      )}
      {p.estado === "enviado" && <p className="text-[15px] text-muted-foreground">Ya nos llegó. Te escribimos por WhatsApp para publicarla.</p>}
      {p.estado === "pausado" && <p className="text-[15px] text-muted-foreground">Tus clientes no la ven por ahora. Escríbenos para activarla.</p>}
      {publicada && p.cambios && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-100 p-4 text-[15px] text-amber-950">
          <span className="font-medium">{p.pendiente ? "Ya nos avisaste. Tus cambios se publican pronto." : "Tienes cambios sin publicar."}</span>
          {panel ? (
            <Button size="sm" disabled={ocupada} onClick={() => void hacer(p.id, () => publicarCambios(p.id), "Publicado. Tus clientes ya ven los cambios.")}>
              {ocupada ? <Loader2 className="animate-spin" /> : <Upload />}
              Publicar cambios
            </Button>
          ) : (
            !p.pendiente && (
              <Button asChild size="sm">
                <a href={pedir ?? "#"} target="_blank" rel="noopener" onClick={() => void hacer(p.id, () => pedirPublicacion(p.id), `Le avisamos a ${MARCA}`)}>
                  Pedir que los publiquen
                </a>
              </Button>
            )
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <a href={`../armar/?nube=${p.id}&paso=2`}>
            <Pencil />
            {esTienda(p.sitio) ? "Cambiar productos y precios" : "Cambiar menú y precios"}
          </a>
        </Button>
        <Button asChild variant="secondary">
          <a href={`../armar/?nube=${p.id}&paso=${p.estado === "borrador" ? p.paso || 1 : 1}`}>Editar todo</a>
        </Button>
        <Button asChild variant="secondary">
          <a href={urlBorrador(p.sitio, p.id)} target="_blank" rel="noopener">
            Vista previa
            <ExternalLink />
          </a>
        </Button>
        {publicada && (
          <Button variant="secondary" onClick={() => void bajarQr(p)}>
            <QrCode />
            QR para imprimir
          </Button>
        )}
        {(p.estado === "borrador" || p.estado === "enviado") && (
          <Button
            variant="ghost"
            className="text-muted-foreground"
            disabled={ocupada}
            onClick={() => {
              if (!window.confirm(`¿Borrar ${nombre} de tu cuenta? No se puede deshacer.`)) return
              void hacer(
                p.id,
                async () => {
                  await borrarPagina(p.id)
                  for (const g of listar()) if (g.nube?.id === p.id) borrar(g.id)
                },
                "Página borrada"
              )
            }}
          >
            <Trash2 />
            Borrar
          </Button>
        )}
      </div>
    </Bloque>
  )
}
