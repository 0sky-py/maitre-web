import { useEffect, useState } from "react"
import { ExternalLink, FilePlus2, Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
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

export function MisPaginas({ abierto, cambiar, actual }: { abierto: boolean; cambiar: (v: boolean) => void; actual?: string }) {
  const [lista, setLista] = useState<Guardado[]>([])
  useEffect(() => {
    if (abierto) setLista(listar())
  }, [abierto])

  return (
    <Sheet open={abierto} onOpenChange={cambiar}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b p-5">
          <SheetTitle className="font-serif text-2xl font-medium">Mis páginas</SheetTitle>
          <SheetDescription>Se guardan en este celular o computadora mientras las armas.</SheetDescription>
        </SheetHeader>
        <div className="grid gap-3 overflow-y-auto p-5">
          <Button asChild size="lg" variant="outline" className="justify-start">
            <a href="./">
              <FilePlus2 />
              Armar una página nueva
            </a>
          </Button>
          {lista.length === 0 && <p className="text-sm text-muted-foreground">Todavía no tienes páginas guardadas.</p>}
          {lista.map((g) => (
            <article key={g.id} className="grid gap-3 rounded-xl border bg-card p-4">
              <div>
                <h3 className="font-semibold">
                  {g.sitio.nombre.trim() || "Sin nombre"}
                  {g.id === actual && <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Abierta</span>}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {infoDe(g.sitio.plantilla).nombre}. Guardada el {fecha(g.actualizado)}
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
                <Button asChild size="sm" variant="outline">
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
                    if (!window.confirm(`¿Borrar ${g.sitio.nombre.trim() || "esta página"}? No se puede deshacer.`)) return
                    borrar(g.id)
                    if (g.id === actual) {
                      window.location.href = "./"
                      return
                    }
                    setLista(listar())
                  }}
                >
                  <Trash2 />
                  Borrar
                </Button>
              </div>
            </article>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}
