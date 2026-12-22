import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { AlertCircle, ArrowLeft, ArrowRight, Check, CloudOff, ExternalLink, Eye, FolderOpen, Loader2, UserRound } from "lucide-react"
import { toast } from "sonner"

import { Iphone } from "@/components/magicui/iphone"
import { Logo } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Toaster } from "@/components/ui/sonner"
import { cn, glass } from "@/lib/utils"
import { conPanel, publicarCambios, traerPagina } from "@/nube/api"
import { hayNube, useCuenta } from "@/nube/cliente"
import { guardar, leer, listar, nuevoId } from "./almacen"
import { decodificar, urlLocal } from "./enlace"
import { MisPaginas } from "./mis-paginas"
import { normalizar } from "./normalizar"
import { PasoContacto } from "./paso-contacto"
import { PasoDominio } from "./paso-dominio"
import { PasoEnviar } from "./paso-enviar"
import { PasoEstilo } from "./paso-estilo"
import { PasoMenu } from "./paso-menu"
import { PasoRestaurante } from "./paso-restaurante"
import { PLANTILLAS, cambiarPlantilla, cargarPlantilla, sitioNuevo } from "./plantillas"
import type { Categoria, DatosPlantilla, Guardado, PlantillaId, Sitio } from "./tipos"
import { deNube, useNube } from "./usar-nube"
import { Telefono, VistaIframe, useEscritorio } from "./vista"

const PASOS = [
  { titulo: "Estilo", h: "Elige el estilo de tu página", p: "Cada estilo es una página completa. Puedes cambiarlo después sin perder lo que escribas." },
  { titulo: "Tu restaurante", h: "Tu restaurante", p: "El nombre, la frase y las fotos que la gente ve primero." },
  { titulo: "Menú", h: "Tu menú", p: "Toca un plato para cambiar su nombre, precio o foto." },
  { titulo: "Contacto", h: "Contacto y horario", p: "Para que te encuentren, te escriban y sepan cuándo abres." },
  { titulo: "Dominio", h: "Tu dominio", p: "La dirección de tu página en internet, como turestaurante.gt." },
  { titulo: "Enviar", h: "Revisa y envíala", p: "Elige tu plan y mándanos tu página por WhatsApp para publicarla." },
]
const ULTIMO = PASOS.length - 1

export function Armador() {
  const [g, setG] = useState<Guardado | null>(null)
  const [datos, setDatos] = useState<DatosPlantilla | null>(null)
  const [paso, setPaso] = useState(0)
  const [cargando, setCargando] = useState<PlantillaId | null>(null)
  const [guardado, setGuardado] = useState<"ok" | "lleno" | null>(null)
  const [verMovil, setVerMovil] = useState(false)
  const [misPaginas, setMisPaginas] = useState(false)
  const escritorio = useEscritorio()
  const titulo = useRef<HTMLHeadingElement>(null)
  const guardadas = useMemo(() => listar().length, [])
  const cuenta = useCuenta()
  const uid = cuenta.sesion?.user.id
  const nube = useNube(g, setG, paso, uid, cuenta.admin)
  const [pedida, setPedida] = useState(() => new URLSearchParams(location.search).get("nube"))
  const [publicando, setPublicando] = useState(false)

  const abrir = useCallback((nuevo: Guardado, enPaso = nuevo.paso) => {
    setG(nuevo)
    setPaso(Math.min(Math.max(0, enPaso || 0), ULTIMO))
    history.replaceState(null, "", `?id=${encodeURIComponent(nuevo.id)}`)
    cargarPlantilla(nuevo.sitio.plantilla)
      .then(setDatos)
      .catch(() => toast("No se pudo cargar el estilo", { description: "Revisa tu conexión y vuelve a abrir la página." }))
  }, [])

  const elegir = useCallback(
    async (id: PlantillaId) => {
      setCargando(id)
      try {
        const d = await cargarPlantilla(id)
        setDatos(d)
        const sig: Guardado = g
          ? { ...g, sitio: cambiarPlantilla(g.sitio, d, !!g.menuEditado) }
          : { id: nuevoId(), sitio: sitioNuevo(d), paso: 0, actualizado: new Date().toISOString() }
        setG(sig)
        history.replaceState(null, "", `?id=${encodeURIComponent(sig.id)}`)
      } catch {
        toast("No se pudo cargar el estilo", { description: "Revisa tu conexión e inténtalo de nuevo." })
      } finally {
        setCargando(null)
      }
    },
    [g]
  )

  // Arranque: enlace compartido (#c=), página guardada (?id=) o estilo elegido desde un demo (?plantilla=).
  useEffect(() => {
    const q = new URLSearchParams(location.search)
    const c = location.hash.match(/^#c=([jz][A-Za-z0-9_-]+)/)
    if (c) {
      decodificar(c[1])
        .then(normalizar)
        .then((sitio) => {
          if (!sitio) throw new Error("enlace vacío")
          abrir({ id: nuevoId(), sitio, paso: 1, menuEditado: true, actualizado: new Date().toISOString() })
          toast("Abrimos la página que te compartieron", { description: "Quedó guardada en Mis páginas para que la puedas editar." })
        })
        .catch(() => toast("No se pudo abrir ese enlace"))
      return
    }
    const id = q.get("id")
    const previo = id ? leer(id) : null
    if (previo) {
      abrir(previo, location.hash === "#enviar" ? ULTIMO : previo.paso)
      return
    }
    if (q.get("nube")) return
    const p = q.get("plantilla")
    if (PLANTILLAS.some((x) => x.id === p)) void elegir(p as PlantillaId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Página abierta desde la cuenta (?nube=): espera a la sesión, la trae y la deja también en este dispositivo.
  useEffect(() => {
    if (!pedida || !cuenta.lista) return
    if (!uid) {
      location.replace(`../cuenta/?abrir=${encodeURIComponent(pedida)}`)
      return
    }
    const enPaso = Number(new URLSearchParams(location.search).get("paso"))
    const local = listar().find((x) => x.nube?.id === pedida)
    let vivo = true
    const listo = (x: Guardado) => {
      setPedida(null)
      abrir(x, enPaso || x.paso)
    }
    if (local) return listo(local)
    traerPagina(pedida, cuenta.admin)
      .then((p) => {
        if (!vivo) return
        if (p) return listo(deNube(p, uid))
        // Puede que la sesión de administrador todavía se esté confirmando.
        if (cuenta.admin) {
          setPedida(null)
          toast("No encontramos esa página en tu cuenta")
        }
      })
      .catch((e: Error) => vivo && toast("No se pudo abrir la página", { description: e.message }))
    const t = window.setTimeout(() => vivo && !cuenta.admin && toast("No encontramos esa página en tu cuenta"), 6000)
    return () => {
      vivo = false
      window.clearTimeout(t)
    }
  }, [pedida, cuenta.lista, cuenta.admin, uid, abrir])

  const ficha = g?.nube
  const puedePublicar = !!ficha && ficha.estado === "publicado" && (conPanel(ficha.plan) || cuenta.admin)
  const publicar = async () => {
    if (!ficha) return
    setPublicando(true)
    try {
      if (nube.sucio && !(await nube.guardar())) throw new Error("Primero hay que guardar los últimos cambios. Inténtalo de nuevo.")
      await publicarCambios(ficha.id)
      toast("Publicado", { description: "Tus clientes ya ven los cambios." })
    } catch (e) {
      toast("No se pudo publicar", { description: (e as Error).message })
    } finally {
      setPublicando(false)
    }
  }

  const cambiar = useCallback((fn: (s: Sitio) => Sitio) => setG((prev) => (prev ? { ...prev, sitio: fn(prev.sitio) } : prev)), [])
  const cambiarMenu = useCallback(
    (fn: (m: Categoria[]) => Categoria[]) => setG((prev) => (prev ? { ...prev, menuEditado: true, sitio: { ...prev.sitio, menu: fn(prev.sitio.menu) } } : prev)),
    []
  )

  // Se guarda solo, un momento después de cada cambio.
  useEffect(() => {
    if (!g) return
    const t = window.setTimeout(() => setGuardado(guardar({ ...g, paso, actualizado: new Date().toISOString() }) ? "ok" : "lleno"), 400)
    return () => window.clearTimeout(t)
  }, [g, paso])
  useEffect(() => {
    if (guardado === "lleno")
      toast("No hay espacio para guardar", { description: "Las fotos llenaron el espacio de este navegador. Quita algunas y se vuelve a guardar." })
  }, [guardado])

  const irA = (n: number) => {
    if (!g && n > 0) return
    setPaso(Math.min(Math.max(0, n), ULTIMO))
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
    window.setTimeout(() => titulo.current?.focus({ preventScroll: true }), 50)
  }

  const s = g?.sitio
  let contenido
  if (!s || paso === 0) contenido = <PasoEstilo sitio={s ?? null} datos={datos} elegir={elegir} cambiar={cambiar} cargando={cargando} />
  else if (paso === 1) contenido = <PasoRestaurante sitio={s} datos={datos} cambiar={cambiar} />
  else if (paso === 2) contenido = <PasoMenu sitio={s} cambiarMenu={cambiarMenu} />
  else if (paso === 3) contenido = <PasoContacto sitio={s} cambiar={cambiar} />
  else if (paso === 4) contenido = <PasoDominio key={g!.id} sitio={s} cambiar={cambiar} />
  else
    contenido = (
      <PasoEnviar
        sitio={s}
        datos={datos}
        id={g!.id}
        cambiar={cambiar}
        irA={irA}
        menuEditado={!!g!.menuEditado}
        ficha={ficha}
        conCuenta={!!uid}
        nubeLista={!nube.sucio && nube.estado === "guardado"}
        puedePublicar={puedePublicar}
        publicar={publicar}
        publicando={publicando}
      />
    )

  return (
    <>
      <div className="bg-decor" aria-hidden="true" />
      <header className={cn("sticky top-0 z-40 border-b", glass)}>
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:h-16 sm:px-6">
          <Logo href="../" />
          <span className="hidden border-l pl-3 text-sm text-muted-foreground sm:inline">Arma tu página</span>
          <div className="ml-auto flex items-center gap-3">
            {guardado === "ok" && nube.estado !== "guardando" && nube.estado !== "error" && (
              <span className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex">
                <Check className="size-3.5" />
                {nube.estado === "guardado" && !nube.sucio ? "Guardado en tu cuenta" : nube.estado === "sin-conexion" ? "Sin conexión, guardado aquí" : "Guardado en este dispositivo"}
              </span>
            )}
            {nube.estado === "guardando" && (
              <span className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex">
                <Loader2 className="size-3.5 animate-spin" />
                Guardando
              </span>
            )}
            {guardado === "lleno" && (
              <span className="flex items-center gap-1.5 text-xs text-destructive">
                <CloudOff className="size-3.5" />
                <span className="max-[400px]:sr-only">Sin espacio</span>
              </span>
            )}
            <Button variant="outline" size="sm" onClick={() => setMisPaginas(true)} className="bg-background/70">
              <FolderOpen />
              <span className="max-[359px]:sr-only">Mis páginas</span>
            </Button>
            {hayNube() && cuenta.lista && (
              <Button asChild size="sm" variant={uid ? "outline" : "default"} className={cn("max-sm:px-2.5", uid && "bg-background/70")}>
                <a href={uid ? "../cuenta/" : `../cuenta/${g ? `?volver=${encodeURIComponent(g.id)}` : ""}`}>
                  <UserRound />
                  <span className="max-sm:sr-only">{uid ? "Mi cuenta" : "Entrar"}</span>
                </a>
              </Button>
            )}
          </div>
        </div>
      </header>

      {nube.estado === "conflicto" && (
        <Aviso texto="Esta página cambió en otro dispositivo.">
          <Button size="sm" onClick={() => void nube.usarReciente()}>
            Usar la más reciente
          </Button>
          <Button size="sm" variant="outline" onClick={() => void nube.quedarme()}>
            Quedarme con esta
          </Button>
        </Aviso>
      )}
      {nube.estado === "error" && <Aviso texto={nube.detalle || "No se pudo guardar en tu cuenta. Sigue guardada en este dispositivo."} />}

      <div className="mx-auto max-w-6xl px-4 pb-32 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)] lg:gap-14 lg:pb-20">
        <main className="min-w-0">
          <nav aria-label="Pasos" className="hidden pt-8 sm:block">
            <ol className="flex flex-wrap gap-1.5">
              {PASOS.map((p, i) => (
                <li key={p.titulo}>
                  <button
                    type="button"
                    onClick={() => irA(i)}
                    disabled={!g && i > 0}
                    aria-current={i === paso ? "step" : undefined}
                    className={cn(
                      "flex h-9 items-center gap-2 rounded-full border pr-3.5 pl-1.5 text-sm transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-45",
                      i === paso ? "border-primary bg-primary text-primary-foreground" : "bg-card/70 hover:border-foreground/30"
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums",
                        i === paso ? "bg-primary-foreground/20" : i < paso && g ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                      )}
                    >
                      {i < paso && g ? <Check className="size-3.5" /> : i + 1}
                    </span>
                    {p.titulo}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <div className="grid gap-2 pt-6 pb-6 sm:pt-8">
            <div className="flex items-center gap-3 sm:hidden">
              <p className="shrink-0 text-sm text-muted-foreground">
                Paso {paso + 1} de {PASOS.length}
              </p>
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${((paso + 1) / PASOS.length) * 100}%` }} />
              </div>
            </div>
            <h1 ref={titulo} tabIndex={-1} className="font-serif text-3xl font-medium tracking-[-0.01em] text-balance outline-none sm:text-4xl">
              {PASOS[paso].h}
            </h1>
            <p className="max-w-prose text-pretty text-muted-foreground">{PASOS[paso].p}</p>
          </div>

          {!g && paso === 0 && guardadas > 0 && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card/70 p-4 text-sm">
              <span>
                Tienes {guardadas} {guardadas === 1 ? "página guardada" : "páginas guardadas"} en este dispositivo.
              </span>
              <Button variant="outline" size="sm" onClick={() => setMisPaginas(true)}>
                Ver mis páginas
              </Button>
            </div>
          )}

          {contenido}

          <div className="mt-10 hidden items-center justify-between gap-3 lg:flex">
            <Button variant="ghost" size="lg" onClick={() => irA(paso - 1)} disabled={paso === 0}>
              <ArrowLeft />
              Atrás
            </Button>
            {paso < ULTIMO && (
              <Button size="lg" onClick={() => irA(paso + 1)} disabled={!g}>
                Siguiente: {PASOS[paso + 1].titulo}
                <ArrowRight />
              </Button>
            )}
          </div>
        </main>

        {escritorio && (
          <aside aria-label="Vista previa">
            <div className="sticky top-24 grid justify-items-center gap-4 pt-8">
              <div style={{ width: "min(300px, calc((100svh - 200px) * 0.49))" }}>
                {s ? (
                  <Telefono sitio={s} />
                ) : (
                  <Iphone
                    tone="dark"
                    screen={
                      <div className="grid size-full place-items-center bg-[#1c1716] p-8 text-center text-sm text-white/70">
                        Elige un estilo para ver tu página aquí.
                      </div>
                    }
                  />
                )}
              </div>
              {s && g && (
                <div className="flex flex-wrap justify-center gap-2">
                  <Button asChild variant="outline" size="sm" className="bg-background/70">
                    <a href={urlLocal(s, g.id)} target="_blank" rel="noopener">
                      Abrir en grande
                      <ExternalLink />
                    </a>
                  </Button>
                  {puedePublicar && (
                    <Button size="sm" onClick={() => void publicar()} disabled={publicando}>
                      {publicando ? "Publicando" : "Publicar cambios"}
                    </Button>
                  )}
                </div>
              )}
              <p className="max-w-60 text-center text-xs text-muted-foreground">Puedes tocar y desplazarte dentro del teléfono para probarla.</p>
            </div>
          </aside>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-2">
          <Button variant="outline" size="icon" className="size-11 shrink-0" onClick={() => irA(paso - 1)} disabled={paso === 0} aria-label="Paso anterior">
            <ArrowLeft />
          </Button>
          <Button variant="secondary" size="lg" className="flex-1 px-3" onClick={() => setVerMovil(true)} disabled={!g}>
            <Eye />
            <span className="min-[375px]:hidden">Ver</span>
            <span className="hidden min-[375px]:inline">Ver tu página</span>
          </Button>
          {paso < ULTIMO && (
            <Button size="lg" className="flex-1 px-3" onClick={() => irA(paso + 1)} disabled={!g}>
              Siguiente
              <ArrowRight />
            </Button>
          )}
        </div>
      </div>

      <Sheet open={verMovil && !escritorio && !!s} onOpenChange={setVerMovil}>
        <SheetContent side="bottom" className="h-[100dvh] gap-0 p-0" onOpenAutoFocus={(e) => e.preventDefault()}>
          <SheetHeader className="border-b px-4 py-3 pr-14">
            <SheetTitle>Así se ve tu página</SheetTitle>
            <SheetDescription>Pruébala como si fueras un cliente.</SheetDescription>
          </SheetHeader>
          {s && <VistaIframe sitio={s} className="min-h-0 w-full flex-1 border-0" />}
        </SheetContent>
      </Sheet>

      <MisPaginas abierto={misPaginas} cambiar={setMisPaginas} actual={g?.id} conCuenta={!!uid} />
      <Toaster position="top-center" />
    </>
  )
}

function Aviso({ texto, children }: { texto: string; children?: React.ReactNode }) {
  return (
    <div role="status" className="border-b bg-amber-50 text-amber-950">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 text-sm sm:px-6">
        <AlertCircle className="size-4 shrink-0" />
        <span className="font-medium">{texto}</span>
        {children && <span className="flex flex-wrap gap-2">{children}</span>}
      </div>
    </div>
  )
}
