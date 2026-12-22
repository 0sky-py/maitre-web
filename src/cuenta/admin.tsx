import { useCallback, useEffect, useState } from "react"
import { AlertCircle, ExternalLink, Loader2, Pencil, QrCode, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Bloque, Campo } from "@/armar/campos"
import { nombreDominio } from "@/armar/dominios"
import { infoDe } from "@/armar/plantillas"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { administrar, adminPaginas, borrarPagina, publicarCambios, urlBorrador, urlPublica, type EstadoPagina, type PaginaNube } from "@/nube/api"
import { loQueFalta } from "@/nube/revisar"
import { Etiqueta, bajarQr, fecha } from "./cuenta"

const FILTROS = [
  { id: "atender", nombre: "Por atender", ok: (p: PaginaNube) => p.pendiente },
  { id: "publicadas", nombre: "Publicadas", ok: (p: PaginaNube) => p.estado === "publicado" },
  { id: "todas", nombre: "Todas", ok: () => true },
] as const

/** Panel de Maître: todas las páginas de los restaurantes. La base de datos revisa que quien lo usa sea administrador. */
export function Admin() {
  const [paginas, setPaginas] = useState<PaginaNube[] | null>(null)
  const [error, setError] = useState("")
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]["id"] | null>(null)

  const cargar = useCallback(async () => {
    setError("")
    try {
      const p = await adminPaginas()
      setPaginas(p)
      setFiltro((f) => f ?? (p.some((x) => x.pendiente) ? "atender" : "todas"))
    } catch (e) {
      setError((e as Error).message)
    }
  }, [])
  useEffect(() => void cargar(), [cargar])

  if (error)
    return (
      <Bloque>
        <p className="flex items-center gap-2 text-sm font-medium">
          <AlertCircle className="size-4 shrink-0" />
          {error}
        </p>
        <Button variant="outline" className="justify-self-start" onClick={() => void cargar()}>
          Intentar de nuevo
        </Button>
      </Bloque>
    )
  if (!paginas)
    return (
      <p className="flex items-center gap-2 text-muted-foreground" role="status">
        <Loader2 className="size-4 animate-spin" />
        Cargando las páginas
      </p>
    )
  const ver = paginas.filter(FILTROS.find((f) => f.id === filtro)?.ok ?? (() => true))
  return (
    <div className="grid gap-4">
      <div role="group" aria-label="Filtrar" className="flex flex-wrap gap-2">
        {FILTROS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filtro === f.id}
            onClick={() => setFiltro(f.id)}
            className={cn(
              "h-9 rounded-full border px-4 text-sm font-medium transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
              filtro === f.id ? "border-primary bg-primary text-primary-foreground" : "bg-card/70 hover:border-foreground/30"
            )}
          >
            {f.nombre} ({paginas.filter(f.ok).length})
          </button>
        ))}
      </div>
      {ver.length === 0 && (
        <p className="text-muted-foreground">{filtro === "atender" ? "Nada pendiente. Aquí aparecen las páginas que te envían para publicar." : "Todavía no hay páginas aquí."}</p>
      )}
      {ver.map((p) => (
        <Ficha key={`${p.id}-${p.version}-${p.estado}-${p.plan}-${p.direccion}-${p.dominio}`} p={p} recargar={cargar} />
      ))}
    </div>
  )
}

function Ficha({ p, recargar }: { p: PaginaNube; recargar: () => Promise<void> }) {
  const nombre = p.sitio.nombre.trim() || "Sin nombre"
  const [plan, setPlan] = useState(p.plan || p.sitio.plan || infoDe(p.sitio.plantilla).plan)
  const [direccion, setDireccion] = useState(p.direccion ?? nombreDominio(p.sitio.nombre))
  const [dominio, setDominio] = useState(p.dominio ?? "")
  const [ocupada, setOcupada] = useState(false)
  const falta = loQueFalta(p.sitio, p.menuEditado)
  const publicada = p.estado === "publicado"
  const tocada = plan !== (p.plan ?? "") || direccion !== (p.direccion ?? "") || dominio !== (p.dominio ?? "")
  const w = p.sitio.whatsapp.length === 8 ? "502" + p.sitio.whatsapp : p.sitio.whatsapp

  const hacer = async (fn: () => Promise<unknown>, listo: string) => {
    setOcupada(true)
    try {
      await fn()
      toast(listo)
      await recargar()
    } catch (e) {
      toast("No se pudo", { description: (e as Error).message })
    } finally {
      setOcupada(false)
    }
  }
  const poner = (estado: EstadoPagina, listo: string) => hacer(() => administrar(p.id, estado, plan, direccion, dominio), listo)

  return (
    <Bloque>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif text-2xl font-medium break-words">{nombre}</h2>
          <p className="text-sm break-words text-muted-foreground">
            {p.correo}. {infoDe(p.sitio.plantilla).nombre}. Editada el {fecha(p.actualizado)}
          </p>
        </div>
        <Etiqueta estado={p.estado} />
      </div>

      {publicada && p.cambios && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <span className="font-medium">{p.pendiente ? "Pidió que publiques sus cambios." : "Tiene cambios sin publicar."}</span>
          <Button size="sm" disabled={ocupada} onClick={() => void hacer(() => publicarCambios(p.id), "Cambios publicados")}>
            Publicar cambios
          </Button>
        </div>
      )}
      {falta.length > 0 && (
        <ul className="grid gap-1 text-sm text-amber-800">
          {falta.map((f) => (
            <li key={f.texto} className="flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              {f.texto}
            </li>
          ))}
        </ul>
      )}
      {(p.sitio.dominio || p.sitio.plan) && (
        <p className="text-sm text-muted-foreground">
          Pidió {[p.sitio.plan && `el plan ${p.sitio.plan}`, p.sitio.dominio && `el dominio ${p.sitio.dominio}`].filter(Boolean).join(" y ")}.
        </p>
      )}

      <div className="grid items-start gap-4 sm:grid-cols-3">
        <Campo etiqueta="Plan">
          {(id) => (
            <select id={id} value={plan} onChange={(e) => setPlan(e.target.value)} className="h-11 w-full rounded-lg border bg-card px-3 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              {["Presencia", "Reservas", "Pedidos", "Firma"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          )}
        </Campo>
        <Campo etiqueta="Dirección web" ayuda={publicada && direccion !== p.direccion ? "Si la cambias, los QR ya impresos dejan de funcionar." : undefined}>
          {(id) => <Input id={id} value={direccion} maxLength={40} autoCapitalize="none" spellCheck={false} onChange={(e) => setDireccion(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} />}
        </Campo>
        <Campo etiqueta="Dominio propio" ayuda="Cuando ya esté comprado.">
          {(id) => <Input id={id} value={dominio} autoCapitalize="none" spellCheck={false} placeholder="lafonda.gt" onChange={(e) => setDominio(e.target.value.trim().toLowerCase())} />}
        </Campo>
      </div>

      <div className="flex flex-wrap gap-2">
        {publicada ? (
          <>
            {tocada && (
              <Button disabled={ocupada} onClick={() => void poner("publicado", "Guardado")}>
                Guardar
              </Button>
            )}
            <Button asChild variant="outline">
              <a href={urlPublica(p.direccion!)} target="_blank" rel="noopener">
                Ver publicada
                <ExternalLink />
              </a>
            </Button>
            <Button variant="outline" onClick={() => void bajarQr(p)}>
              <QrCode />
              QR para imprimir
            </Button>
          </>
        ) : (
          <Button disabled={ocupada || direccion.length < 3} onClick={() => void poner("publicado", "Página publicada")}>
            {ocupada && <Loader2 className="animate-spin" />}
            {p.estado === "pausado" ? "Volver a activar" : "Publicar"}
          </Button>
        )}
        <Button asChild variant="outline">
          <a href={urlBorrador(p.sitio, p.id)} target="_blank" rel="noopener">
            Ver borrador
            <ExternalLink />
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href={`../armar/?nube=${p.id}&paso=1`}>
            <Pencil />
            Editar
          </a>
        </Button>
        {w && (
          <Button asChild variant="outline">
            <a href={`https://wa.me/${w}`} target="_blank" rel="noopener">
              Escribirle
            </a>
          </Button>
        )}
        {publicada && (
          <Button variant="ghost" className="text-muted-foreground" disabled={ocupada} onClick={() => window.confirm(`¿Pausar ${nombre}? Sus clientes dejarán de verla.`) && void poner("pausado", "Página en pausa")}>
            Pausar
          </Button>
        )}
        {!publicada && (
          <Button
            variant="ghost"
            className="text-muted-foreground"
            disabled={ocupada}
            onClick={() => window.confirm(`¿Borrar ${nombre}, de ${p.correo}? No se puede deshacer.`) && void hacer(() => borrarPagina(p.id), "Página borrada")}
          >
            <Trash2 />
            Borrar
          </Button>
        )}
      </div>
    </Bloque>
  )
}
