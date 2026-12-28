import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { AlertCircle, ArrowLeft, ArrowRight, Check, CloudOff, ExternalLink, Eye, FolderOpen, Loader2, UserRound } from "lucide-react"
import { toast } from "sonner"

import { Telefono as Marco } from "@/componentes/equipos"
import { Logo } from "@/componentes/logo"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"
import { conPanel, publicarCambios, traerPagina } from "@/nube/api"
import { hayNube, useCuenta } from "@/nube/cliente"
import { guardar, leer, listar, nuevoId } from "./almacen"
import { decodificar, urlLocal } from "./enlace"
import { MisPaginas } from "./mis-paginas"
import { deRopa, normalizar } from "./normalizar"
import { PasoContacto } from "./paso-contacto"
import { PasoDominio } from "./paso-dominio"
import { PasoEnviar } from "./paso-enviar"
import { PasoEstilo } from "./paso-estilo"
import { PasoMenu } from "./paso-menu"
import { PasoNegocio } from "./paso-negocio"
import { PLANTILLAS, cambiarPlantilla, cargarPlantilla, esTienda, palabras, sitioNuevo } from "./plantillas"
import type { Categoria, DatosPlantilla, Guardado, PlantillaId, Sitio } from "./tipos"
import { deNube, useNube } from "./usar-nube"
import { Telefono, VistaIframe, useEscritorio } from "./vista"

/** Los pasos dicen "tienda" o "restaurante" según la plantilla. */
function pasosDe(s: Sitio | undefined) {
  const w = palabras(s)
  const tienda = !s || esTienda(s)
  return [
    { titulo: "Plantilla", h: "Elige una plantilla", p: "Cada una es una página completa. Puedes cambiarla después sin perder lo que escribas." },
    s
      ? { titulo: `Tu ${w.negocio}`, h: `Tu ${w.negocio}`, p: tienda && !deRopa(s) ? "El nombre, el carrusel y lo que la gente ve primero." : "El nombre, la frase y las fotos que la gente ve primero." }
      : { titulo: "Tu negocio", h: "", p: "" },
    tienda
      ? { titulo: "Productos", h: "Tus productos", p: `Toca un producto para cambiar su nombre, precio, fotos${deRopa(s) ? ", tallas" : ""} o colores.` }
      : { titulo: "Menú", h: "Tu menú", p: "Toca un plato para cambiar su nombre, precio o foto." },
    { titulo: "Contacto", h: tienda ? "Contacto y ventas" : "Contacto y horario", p: tienda ? "Cómo te escriben, cómo entregas y cómo cobras." : "Para que te encuentren, te escriban y sepan cuándo abres." },
    { titulo: "Dominio", h: "Tu dominio", p: `La dirección de tu página en internet, como ${w.dominio}.gt.` },
    { titulo: "Enviar", h: "Revisa y envíala", p: "Elige tu plan y mándanos tu página por WhatsApp para publicarla." },
  ]
}
const ULTIMO = 5
/** El plan elegido en la página principal (armar/?plan=Pedidos). */
const PLAN_PEDIDO = new URLSearchParams(location.search).get("plan") ?? ""
export function Armador() {
  const [g, setG] = useState<Guardado | null>(null)
  const [datos, setDatos] = useState<DatosPlantilla | null>(null)
  const [paso, setPaso] = useState(0)
  const [cargando, setCargando] = useState<PlantillaId | null>(null)
  const [guardado, setGuardado] = useState<"ok" | "lleno" | null>(null)
  const [verMovil, setVerMovil] = useState(false)
  const [mira, setMira] = useState<string | undefined>()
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
      .catch(() => toast("No se pudo cargar la plantilla", { description: "Revisa tu conexión y vuelve a abrir la página." }))
  }, [])

  const elegir = useCallback(
    async (id: PlantillaId) => {
      setCargando(id)
      try {
        const d = await cargarPlantilla(id)
        setDatos(d)
        const sig: Guardado = g
          ? { ...g, sitio: cambiarPlantilla(g.sitio, d, !!g.menuEditado) }
          : { id: nuevoId(), sitio: conPlan(sitioNuevo(d)), paso: 0, actualizado: new Date().toISOString() }
        setG(sig)
        history.replaceState(null, "", `?id=${encodeURIComponent(sig.id)}`)
      } catch {
        toast("No se pudo cargar la plantilla", { description: "Revisa tu conexión e inténtalo de nuevo." })
      } finally {
        setCargando(null)
      }
    },
    [g]
  )

  // Arranque: enlace compartido (#c=), página guardada (?id=) o plantilla elegida desde un demo (?plantilla=).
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
    setMira(undefined)
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
    window.setTimeout(() => titulo.current?.focus({ preventScroll: true }), 50)
  }

  const s = g?.sitio
  const PASOS = pasosDe(s)
  let contenido
  if (!s || paso === 0) contenido = <PasoEstilo sitio={s ?? null} datos={datos} elegir={elegir} cambiar={cambiar} cargando={cargando} />
  else if (paso === 1) contenido = <PasoNegocio key={s.plantilla} sitio={s} datos={datos} cambiar={cambiar} />
  else if (paso === 2) contenido = <PasoMenu key={g!.id + s.plantilla} sitio={s} cambiarMenu={cambiarMenu} menuEditado={!!g!.menuEditado} mirar={setMira} />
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
    <div className="min-h-svh bg-muted">
      <header className="dark sticky top-0 z-40 barra-fija text-foreground [--barra:#000]">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Logo href="../" />
          <div className="ml-auto flex items-center gap-3">
            {guardado === "ok" && nube.estado !== "guardando" && nube.estado !== "error" && (
              <span className="hidden items-center gap-1.5 text-[13px] text-muted-foreground md:flex">
                <Check className="size-3.5" />
                {nube.estado === "guardado" && !nube.sucio ? "Guardado en tu cuenta" : nube.estado === "sin-conexion" ? "Sin conexión, guardado aquí" : "Guardado en este dispositivo"}
              </span>
            )}
            {nube.estado === "guardando" && (
              <span className="hidden items-center gap-1.5 text-[13px] text-muted-foreground md:flex">
                <Loader2 className="size-3.5 animate-spin" />
                Guardando
              </span>
            )}
            {guardado === "lleno" && (
              <span className="flex items-center gap-1.5 text-[13px] text-destructive">
                <CloudOff className="size-3.5" />
                <span className="max-[400px]:sr-only">Sin espacio</span>
              </span>
            )}
            <Button variant="secondary" size="sm" onClick={() => setMisPaginas(true)}>
              <FolderOpen />
              <span className="max-[359px]:sr-only">Mis páginas</span>
            </Button>
            {hayNube() && cuenta.lista && (
              <Button asChild size="sm" variant={uid ? "secondary" : "default"} className="max-sm:px-2.5">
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
          <Button size="sm" variant="secondary" onClick={() => void nube.quedarme()}>
            Quedarme con esta
          </Button>
        </Aviso>
      )}
      {nube.estado === "error" && <Aviso texto={nube.detalle || "No se pudo guardar en tu cuenta. Sigue guardada en este dispositivo."} />}

      <div className="mx-auto max-w-6xl px-4 pb-32 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)] lg:gap-14 lg:pb-20">
        <main className="min-w-0">
          <nav aria-label="Pasos" className="hidden pt-8 sm:block">
            <ol className="-ml-4 flex flex-wrap gap-0.5">
              {PASOS.map((p, i) => (
                <li key={p.titulo}>
                  <button
                    type="button"
                    onClick={() => irA(i)}
                    disabled={!g && i > 0}
                    aria-current={i === paso ? "step" : undefined}
                    className={cn(
                      "flex h-9 items-center gap-1.5 rounded-full px-4 text-[15px] transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-40",
                      i === paso ? "bg-foreground text-background" : "hover:bg-foreground/8"
                    )}
                  >
                    {i < paso && g && <Check className="size-3.5 text-jade" strokeWidth={3} aria-hidden="true" />}
                    {p.titulo}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <div className="grid gap-2 pt-6 pb-6 sm:pt-8">
            <div className="flex items-center gap-3 sm:hidden">
              <p className="shrink-0 text-[15px] text-muted-foreground">
                Paso {paso + 1} de {PASOS.length}
              </p>
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/12" aria-hidden="true">
                <div className="h-full rounded-full bg-foreground transition-[width]" style={{ width: `${((paso + 1) / PASOS.length) * 100}%` }} />
              </div>
            </div>
            <h1 ref={titulo} tabIndex={-1} className="text-[34px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance outline-none sm:text-[44px]">
              {PASOS[paso].h}
            </h1>
            <p className="max-w-prose text-[17px] leading-snug text-pretty text-muted-foreground">{PASOS[paso].p}</p>
          </div>

          {!g && paso === 0 && guardadas > 0 && (
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-card p-5 text-[15px]">
              <span>
                Tienes {guardadas} {guardadas === 1 ? "página guardada" : "páginas guardadas"} en este dispositivo.
              </span>
              <Button variant="secondary" size="sm" onClick={() => setMisPaginas(true)}>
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
                  <Telefono sitio={s} datos={datos} mira={mira} />
                ) : (
                  <Marco techo={{ fondo: "#000000", tinta: "#ffffff" }} className="drop-shadow-[0_26px_40px_rgba(0,0,0,0.25)]">
                    <p className="grid size-full place-items-center p-8 text-center text-[15px] text-white/70">Elige una plantilla para ver tu página aquí.</p>
                  </Marco>
                )}
              </div>
              {s && g && (
                <div className="flex flex-wrap justify-center gap-2">
                  <Button asChild variant="secondary" size="sm" className="bg-card hover:bg-secondary">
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
              <p className="max-w-60 text-center text-[13px] leading-snug text-muted-foreground">Toca y desplázate dentro del teléfono para probarla.</p>
            </div>
          </aside>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/90 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-2">
          <Button variant="secondary" size="icon" className="size-12 shrink-0" onClick={() => irA(paso - 1)} disabled={paso === 0} aria-label="Paso anterior">
            <ArrowLeft />
          </Button>
          <Button variant="secondary" size="lg" className="min-w-0 flex-1 shrink px-3! text-[16px]" onClick={() => setVerMovil(true)} disabled={!g}>
            <Eye className="max-[359px]:hidden" />
            <span className="min-[375px]:hidden">Ver</span>
            <span className="hidden min-[375px]:inline">Ver tu página</span>
          </Button>
          {paso < ULTIMO && (
            <Button size="lg" className="min-w-0 flex-1 shrink px-3! text-[16px]" onClick={() => irA(paso + 1)} disabled={!g}>
              Siguiente
              <ArrowRight className="max-[409px]:hidden" />
            </Button>
          )}
        </div>
      </div>

      <Sheet open={verMovil && !escritorio && !!s} onOpenChange={setVerMovil}>
        <SheetContent side="bottom" className="h-[100dvh] gap-0 border-0 p-0" onOpenAutoFocus={(e) => e.preventDefault()}>
          <SheetHeader className="border-b px-5 py-3 pr-14">
            <SheetTitle>Así se ve tu página</SheetTitle>
            <SheetDescription>Pruébala como si fueras un cliente.</SheetDescription>
          </SheetHeader>
          {s && <VistaIframe sitio={s} className="min-h-0 w-full flex-1 border-0" />}
        </SheetContent>
      </Sheet>

      <MisPaginas abierto={misPaginas} cambiar={setMisPaginas} actual={g?.id} conCuenta={!!uid} />
      <Toaster position="top-center" />
    </div>
  )
}

function Aviso({ texto, children }: { texto: string; children?: React.ReactNode }) {
  return (
    <div role="status" className="bg-amber-100 text-amber-950">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 text-[15px] sm:px-6">
        <AlertCircle className="size-4 shrink-0" />
        <span className="font-medium">{texto}</span>
        {children && <span className="flex flex-wrap gap-2">{children}</span>}
      </div>
    </div>
  )
}

/** Si se llegó eligiendo un plan, la página empieza con ese plan. */
function conPlan(s: Sitio): Sitio {
  if (!["Presencia", "Reservas", "Pedidos"].includes(PLAN_PEDIDO)) return s
  return { ...s, plan: PLAN_PEDIDO, ...(esTienda(s) ? { catalogo: PLAN_PEDIDO !== "Pedidos" } : {}) }
}
