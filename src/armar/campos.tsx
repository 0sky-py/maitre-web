import { useId, useRef, useState, type ReactNode } from "react"
import { ImagePlus, Loader2, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { leerFoto, verFoto } from "./fotos"

/** Etiqueta, campo y una línea de ayuda debajo. */
export function Campo({ etiqueta, ayuda, children, className }: { etiqueta: string; ayuda?: ReactNode; children: (id: string) => ReactNode; className?: string }) {
  const id = useId()
  return (
    <div className={cn("grid gap-2", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {etiqueta}
      </label>
      {children(id)}
      {ayuda && <p className="text-[13px] leading-snug text-muted-foreground">{ayuda}</p>}
    </div>
  )
}

/** Interruptor de sí o no. */
export function Interruptor({ activo, onCambio, etiqueta, ayuda }: { activo: boolean; onCambio: (v: boolean) => void; etiqueta: string; ayuda?: string }) {
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="grid gap-1">
        <span id={id} className="text-sm font-medium">
          {etiqueta}
        </span>
        {ayuda && <span className="text-[13px] leading-snug text-muted-foreground">{ayuda}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={activo}
        aria-labelledby={id}
        onClick={() => onCambio(!activo)}
        className={cn(
          "relative h-7 w-12 shrink-0 rounded-full border transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          activo ? "border-primary bg-primary" : "border-input bg-muted"
        )}
      >
        <span className={cn("absolute top-0.5 left-0.5 size-[22px] rounded-full bg-white shadow transition-transform", activo && "translate-x-5")} />
      </button>
    </div>
  )
}

/** Subir una foto desde el celular o la computadora. Se achica antes de guardarse. */
export function SubirFoto({
  valor,
  onCambio,
  etiqueta,
  ayuda,
  logo = false,
  aspecto = "aspect-[16/10]",
  max,
  textoQuitar = "Quitar",
}: {
  valor: string
  onCambio: (v: string) => void
  etiqueta: string
  ayuda?: string
  logo?: boolean
  aspecto?: string
  max?: number
  textoQuitar?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const [cargando, setCargando] = useState(false)
  const src = verFoto(valor, 640, 400)
  const elegir = async (file?: File) => {
    if (!file) return
    setCargando(true)
    try {
      onCambio(await leerFoto(file, { logo, max: max ?? (logo ? 480 : 960) }))
    } catch {
      toast("No se pudo abrir esa foto", { description: "Prueba con otra foto en JPG o PNG." })
    } finally {
      setCargando(false)
      if (input.current) input.current.value = ""
    }
  }
  return (
    <div className="grid gap-2">
      <span className="text-sm font-medium">{etiqueta}</span>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className={cn(
            "relative grid shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed bg-muted/60 text-muted-foreground transition-colors hover:bg-muted",
            logo ? "size-20" : cn("w-32", aspecto)
          )}
          aria-label={src ? `Cambiar ${etiqueta.toLowerCase()}` : `Subir ${etiqueta.toLowerCase()}`}
        >
          {src ? (
            <img src={src} alt="" className={cn("size-full", logo ? "object-contain p-1.5" : "object-cover")} />
          ) : (
            <ImagePlus className="size-6" />
          )}
          {cargando && (
            <span className="absolute inset-0 grid place-items-center bg-background/70">
              <Loader2 className="size-5 animate-spin" />
            </span>
          )}
        </button>
        <div className="grid gap-2">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()} disabled={cargando}>
              {src ? "Cambiar" : "Subir foto"}
            </Button>
            {valor && (
              <Button type="button" variant="ghost" size="sm" onClick={() => onCambio("")} className="text-muted-foreground">
                <Trash2 />
                {textoQuitar}
              </Button>
            )}
          </div>
          {ayuda && <p className="text-[13px] leading-snug text-muted-foreground">{ayuda}</p>}
        </div>
      </div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => elegir(e.target.files?.[0])} />
    </div>
  )
}

/** Texto en serif para los títulos de cada sección del formulario. */
export function Bloque({ titulo, children, className }: { titulo?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("grid grid-cols-[minmax(0,1fr)] gap-5 rounded-2xl border bg-card/70 p-4 shadow-xs backdrop-blur-sm sm:p-6", className)}>
      {titulo && <h2 className="font-serif text-xl font-medium">{titulo}</h2>}
      {children}
    </section>
  )
}
