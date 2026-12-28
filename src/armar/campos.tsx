import { useId, useRef, useState, type ReactNode } from "react"
import { ImagePlus, Loader2, Trash2, X } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { CAMPO, Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { leerFoto, verFoto } from "./fotos"

/** Etiqueta, campo y una línea de ayuda debajo. */
export function Campo({ etiqueta, ayuda, children, className }: { etiqueta: string; ayuda?: ReactNode; children: (id: string) => ReactNode; className?: string }) {
  const id = useId()
  return (
    <div className={cn("grid content-start gap-2", className)}>
      <label htmlFor={id} className="text-[15px] font-medium">
        {etiqueta}
      </label>
      {children(id)}
      {ayuda && <p className="text-[14px] leading-snug text-pretty text-muted-foreground">{ayuda}</p>}
    </div>
  )
}

export function Lista({ className, ...p }: React.ComponentProps<"select">) {
  return <select className={cn(CAMPO, "h-12 appearance-auto pr-3", className)} {...p} />
}

/** Un precio en quetzales. Deja escribir decimales con punto o coma. */
export function Precio({
  id,
  valor,
  onCambio,
  vacio = "0",
  className,
  cero,
}: {
  id?: string
  valor?: number
  /** El segundo dato dice si el campo quedó vacío. */
  onCambio: (n: number, vacio: boolean) => void
  vacio?: string
  className?: string
  /** Muestra el 0 en lugar de dejar el campo vacío. */
  cero?: boolean
}) {
  const [texto, setTexto] = useState<string | null>(null)
  return (
    <div className={cn("relative", className)}>
      <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[17px] text-muted-foreground" aria-hidden="true">
        Q
      </span>
      <Input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        className="pl-9 tabular-nums"
        value={texto ?? (valor || (cero && valor === 0) ? (Number.isInteger(valor) ? String(valor) : valor.toFixed(2)) : "")}
        placeholder={vacio}
        onChange={(e) => {
          const t = e.target.value.replace(",", ".").replace(/[^\d.]/g, "")
          setTexto(t)
          const n = parseFloat(t)
          onCambio(Number.isFinite(n) ? Math.round(n * 100) / 100 : 0, !Number.isFinite(n))
        }}
        onBlur={() => setTexto(null)}
      />
    </div>
  )
}

/** Interruptor de sí o no. */
export function Interruptor({ activo, onCambio, etiqueta, ayuda }: { activo: boolean; onCambio: (v: boolean) => void; etiqueta: string; ayuda?: string }) {
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-5">
      <div className="grid gap-1">
        <span id={id} className="text-[15px] font-medium">
          {etiqueta}
        </span>
        {ayuda && <span className="text-[14px] leading-snug text-pretty text-muted-foreground">{ayuda}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={activo}
        aria-labelledby={id}
        onClick={() => onCambio(!activo)}
        className={cn(
          "relative h-[31px] w-[51px] shrink-0 rounded-full p-[2px] transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          activo ? "bg-[#1f9d6f]" : "bg-foreground/20"
        )}
      >
        <span className={cn("block size-[27px] rounded-full bg-white shadow transition-transform", activo && "translate-x-5")} />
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
  alta,
  max,
  textoQuitar = "Quitar",
}: {
  valor: string
  onCambio: (v: string) => void
  etiqueta: string
  ayuda?: string
  logo?: boolean
  /** La foto va en vertical. */
  alta?: boolean
  max?: number
  textoQuitar?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const [cargando, setCargando] = useState(false)
  const src = alta ? verFoto(valor, 300, 400) : verFoto(valor, 640, 400)
  const elegir = async (file?: File) => {
    if (!file) return
    setCargando(true)
    try {
      onCambio(await leerFoto(file, { logo, max: max ?? (logo ? 480 : 1100) }))
    } catch {
      toast("No se pudo abrir esa foto", { description: "Prueba con otra foto en JPG o PNG." })
    } finally {
      setCargando(false)
      if (input.current) input.current.value = ""
    }
  }
  return (
    <div className="grid gap-2">
      <span className="text-[15px] font-medium">{etiqueta}</span>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className={cn(
            "relative grid shrink-0 place-items-center overflow-hidden rounded-2xl bg-muted text-muted-foreground transition-colors outline-none hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring/50",
            logo ? "size-20" : alta ? "aspect-3/4 w-24" : "aspect-[16/10] w-32"
          )}
          aria-label={src ? `Cambiar ${etiqueta.toLowerCase()}` : `Subir ${etiqueta.toLowerCase()}`}
        >
          {src ? <img src={src} alt="" className={cn("size-full", logo ? "object-contain p-1.5" : "object-cover")} /> : <ImagePlus className="size-6" />}
          {cargando && (
            <span className="absolute inset-0 grid place-items-center bg-background/70">
              <Loader2 className="size-5 animate-spin" />
            </span>
          )}
        </button>
        <div className="grid gap-2">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => input.current?.click()} disabled={cargando}>
              {src ? "Cambiar" : "Subir foto"}
            </Button>
            {valor && (
              <Button type="button" variant="ghost" size="sm" onClick={() => onCambio("")} className="text-muted-foreground">
                <Trash2 />
                {textoQuitar}
              </Button>
            )}
          </div>
          {ayuda && <p className="text-[14px] leading-snug text-pretty text-muted-foreground">{ayuda}</p>}
        </div>
      </div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => elegir(e.target.files?.[0])} />
    </div>
  )
}

/** Varias fotos a la vez. La primera es la principal; tocar otra la pone de primera. */
export function SubirFotos({
  valor,
  onCambio,
  etiqueta,
  ayuda,
  tope,
  max = 1100,
  chica,
}: {
  valor: string[]
  onCambio: (v: string[]) => void
  etiqueta: string
  ayuda?: string
  tope: number
  max?: number
  chica?: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  const [cargando, setCargando] = useState(false)
  const agregar = async (files: FileList | null) => {
    if (!files?.length) return
    setCargando(true)
    const nuevas: string[] = []
    let mal = 0
    for (const f of [...files].slice(0, tope - valor.length)) {
      try {
        nuevas.push(await leerFoto(f, { max }))
      } catch {
        mal++
      }
    }
    if (nuevas.length) onCambio([...valor, ...nuevas].slice(0, tope))
    if (mal) toast(mal === 1 ? "No se pudo abrir una de las fotos" : `No se pudieron abrir ${mal} fotos`, { description: "Prueba con fotos en JPG o PNG." })
    setCargando(false)
    if (input.current) input.current.value = ""
  }
  return (
    <div className="grid gap-2">
      <span className={cn("font-medium", chica ? "text-[14px]" : "text-[15px]")}>{etiqueta}</span>
      <div className={cn("grid gap-2", chica ? "grid-cols-5" : "grid-cols-4")}>
        {valor.map((f, i) => (
          <div key={f.slice(-40) + i} className="relative aspect-square overflow-hidden rounded-xl bg-muted">
            <button
              type="button"
              className="size-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset"
              disabled={i === 0}
              aria-label={i === 0 ? "Foto principal" : `Usar la foto ${i + 1} como principal`}
              onClick={() => onCambio([f, ...valor.filter((_, j) => j !== i)])}
            >
              <img src={verFoto(f, 220, 220)} alt="" className="size-full object-cover" />
            </button>
            {i === 0 && !chica && <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded-full bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white">Principal</span>}
            <button
              type="button"
              onClick={() => onCambio(valor.filter((_, j) => j !== i))}
              className="absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-black/60 text-white"
              aria-label={`Quitar la foto ${i + 1}`}
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}
        {valor.length < tope && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className={cn("grid aspect-square place-items-center rounded-xl text-muted-foreground transition-colors outline-none hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring/50", chica ? "bg-background" : "bg-muted")}
            aria-label={`Agregar ${etiqueta.toLowerCase()}`}
          >
            {cargando ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          </button>
        )}
      </div>
      {ayuda && <p className="text-[14px] leading-snug text-pretty text-muted-foreground">{ayuda}</p>}
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => agregar(e.target.files)} />
    </div>
  )
}

/** Un grupo de campos del formulario. */
export function Bloque({ titulo, ayuda, accion, children, className }: { titulo?: string; ayuda?: ReactNode; accion?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("grid grid-cols-[minmax(0,1fr)] gap-5 rounded-[24px] bg-card p-5 sm:p-7", className)}>
      {titulo && (
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[21px] leading-tight font-semibold tracking-[-0.02em]">{titulo}</h2>
            {accion}
          </div>
          {ayuda && <p className="text-[15px] leading-snug text-pretty text-muted-foreground">{ayuda}</p>}
        </div>
      )}
      {children}
    </section>
  )
}
