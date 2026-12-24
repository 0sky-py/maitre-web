import { useEffect, useState } from "react"
import { ExternalLink, FilePlus2, Pencil, Trash2, UserRound } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { hayNube } from "@/nube/cliente"
import { borrar, listar } from "./almacen"
import { urlLocal } from "./enlace"
import { infoDe } from "./plantillas"
import type { Guardado } from "./tipos"

const fecha = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString("es-GT", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })
  } catch {
    return ""
  }
}

export function MisPaginas({ abierto, cambiar, actual, conCuenta }: { abierto: boolean; cambiar: (v: boolean) => void; actual?: string; conCuenta: boolean }) {
  const [lista, setLista] = useState<Guardado[]>([])
  useEffect(() => {
    if (abierto) setLista(listar())
  }, [abierto])

  return (
    <Sheet open={abierto} onOpenChange={cambiar}>
      <SheetContent side="right" className="w-full gap-0 border-0 sm:max-w-md">
        <SheetHeader className="px-6 pt-6 pb-2">
          <SheetTitle className="text-[26px] tracking-[-0.03em]">Mis páginas</SheetTitle>
          <SheetDescription className="text-[15px]">Las que tienes en este celular o computadora.</SheetDescription>
        </SheetHeader>
        <div className="grid gap-3 overflow-y-auto p-6 pt-4">
          <Button asChild size="lg" className="justify-start">
            <a href="./">
              <FilePlus2 />
              Armar una página nueva
            </a>
          </Button>
          {hayNube() && (
            <Button asChild size="lg" variant="secondary" className="justify-start">
              <a href="../cuenta/">
                <UserRound />
                {conCuenta ? "Ver las de mi cuenta" : "Entrar para verlas en todos tus dispositivos"}
              </a>
            </Button>
          )}
          {lista.length === 0 && <p className="text-sm text-muted-foreground">Todavía no tienes páginas guardadas.</p>}
          {lista.map((g) => (
            <article key={g.id} className="grid gap-3 rounded-2xl bg-muted p-4">
              <div>
                <h3 className="text-[17px] font-semibold">
                  {g.sitio.nombre.trim() || "Sin nombre"}
                  {g.id === actual && <span className="ml-2 rounded-full bg-jade/12 px-2.5 py-0.5 text-[13px] font-medium text-jade">Abierta</span>}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {infoDe(g.sitio.plantilla).nombre}. {g.nube ? "En tu cuenta" : "Solo en este dispositivo"}. {fecha(g.actualizado)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {g.id !== actual && (
                  <Button asChild size="sm">
                    <a href={`./?id=${encodeURIComponent(g.id)}`}>
                      <Pencil />
                      Editar
                    </a>
                  </Button>
                )}
                <Button asChild size="sm" variant="secondary">
                  <a href={urlLocal(g.sitio, g.id)} target="_blank" rel="noopener">
                    Ver
                    <ExternalLink />
                  </a>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground"
                  onClick={() => {
                    const n = g.sitio.nombre.trim() || "esta página"
                    if (!window.confirm(g.nube ? `¿Quitar ${n} de este dispositivo? Sigue guardada en tu cuenta.` : `¿Borrar ${n}? No se puede deshacer.`)) return
                    borrar(g.id)
                    if (g.id === actual) {
                      window.location.href = "./"
                      return
                    }
                    setLista(listar())
                  }}
                >
                  <Trash2 />
                  {g.nube ? "Quitar" : "Borrar"}
                </Button>
              </div>
            </article>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}
