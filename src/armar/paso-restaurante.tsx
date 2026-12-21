import { useRef, useState } from "react"
import { ImagePlus, Loader2, X } from "lucide-react"
import { toast } from "sonner"

import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Bloque, Campo, SubirFoto } from "./campos"
import { leerFoto, verFoto } from "./fotos"
import type { DatosPlantilla, FotoLugar, Sitio } from "./tipos"

type Props = { sitio: Sitio; datos: DatosPlantilla | null; cambiar: (fn: (s: Sitio) => Sitio) => void }

export function PasoRestaurante({ sitio, datos, cambiar }: Props) {
  const ej = datos?.sitio
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <Bloque>
        <Campo etiqueta="Nombre del restaurante" ayuda="Así aparece en grande en tu página y en la pestaña del navegador.">
          {(id) => (
            <Input
              id={id}
              value={sitio.nombre}
              maxLength={40}
              autoComplete="organization"
              placeholder={ej ? `Por ejemplo: ${ej.nombre}` : ""}
              onChange={(e) => cambiar((s) => ({ ...s, nombre: e.target.value }))}
            />
          )}
        </Campo>
        <Campo etiqueta="Una frase que lo describa" ayuda="Opcional. Mientras esté vacía, la vista previa muestra la del ejemplo.">
          {(id) => (
            <Textarea
              id={id}
              value={sitio.eslogan}
              maxLength={160}
              rows={2}
              placeholder={ej?.eslogan}
              onChange={(e) => cambiar((s) => ({ ...s, eslogan: e.target.value }))}
            />
          )}
        </Campo>
      </Bloque>

      <Bloque titulo="Fotos">
        <SubirFoto
          logo
          etiqueta="Logo"
          valor={sitio.logo}
          onCambio={(v) => cambiar((s) => ({ ...s, logo: v }))}
          ayuda="Opcional. Se ve mejor en PNG con fondo transparente."
        />
        <SubirFoto
          etiqueta="Foto de portada"
          valor={sitio.portada}
          onCambio={(v) => cambiar((s) => ({ ...s, portada: v }))}
          ayuda={sitio.portada ? "Es la foto grande de arriba." : "Mientras no subas una, se ve la foto del ejemplo."}
          textoQuitar="Usar la del ejemplo"
        />
        {sitio.plantilla === "ceniza" && <Galeria sitio={sitio} cambiar={cambiar} />}
      </Bloque>
    </div>
  )
}

/** Fotos del lugar (solo en el estilo con reservas): hasta cinco. */
function Galeria({ sitio, cambiar }: Pick<Props, "sitio" | "cambiar">) {
  const input = useRef<HTMLInputElement>(null)
  const [cargando, setCargando] = useState(false)
  const fotos = sitio.galeria ?? []
  const deEjemplo = fotos.some((f) => !f.foto.startsWith("data:"))

  const agregar = async (files: FileList | null) => {
    if (!files?.length) return
    setCargando(true)
    try {
      const nuevas: FotoLugar[] = []
      for (const f of [...files].slice(0, 5 - fotos.length)) nuevas.push({ foto: await leerFoto(f, { max: 1200 }), alt: `Foto de ${sitio.nombre || "el restaurante"}` })
      cambiar((s) => ({ ...s, galeria: [...(s.galeria ?? []), ...nuevas].slice(0, 5) }))
    } catch {
      toast("No se pudo abrir una de las fotos", { description: "Prueba con fotos en JPG o PNG." })
    } finally {
      setCargando(false)
      if (input.current) input.current.value = ""
    }
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-medium">Fotos del lugar</span>
        {deEjemplo && (
          <button
            type="button"
            className="text-sm text-primary underline-offset-4 hover:underline"
            onClick={() => cambiar((s) => ({ ...s, galeria: (s.galeria ?? []).filter((f) => f.foto.startsWith("data:")) }))}
          >
            Quitar las de ejemplo
          </button>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {fotos.map((f, i) => (
          <div key={i} className="relative aspect-square overflow-hidden rounded-xl bg-muted">
            <img src={verFoto(f.foto, 200, 200)} alt={f.alt || ""} className="size-full object-cover" />
            <button
              type="button"
              onClick={() => cambiar((s) => ({ ...s, galeria: (s.galeria ?? []).filter((_, j) => j !== i) }))}
              className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full bg-black/60 text-white"
              aria-label={`Quitar la foto ${i + 1}`}
            >
              <X className="size-4" />
            </button>
          </div>
        ))}
        {fotos.length < 5 && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="grid aspect-square place-items-center rounded-xl border border-dashed bg-muted/60 text-muted-foreground hover:bg-muted"
            aria-label="Agregar fotos del lugar"
          >
            {cargando ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-6" />}
          </button>
        )}
      </div>
      <p className="text-[13px] leading-snug text-muted-foreground">
        Hasta cinco fotos de tu salón, tu cocina o tus platos. La primera sale más grande.
      </p>
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => agregar(e.target.files)} />
    </div>
  )
}
