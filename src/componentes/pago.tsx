import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react"
import { Lock, RotateCcw, X } from "lucide-react"

import { MARCA } from "@/lib/marca"
import { cn } from "@/lib/utils"
import { Disco } from "./logo"
import "./pago.css"

// Muestra de pagos con tarjeta. No es un formulario: los datos se escriben solos y nada se guarda ni se envía,
// para que a nadie se le ocurra poner su tarjeta de verdad.

export type Acabado = "obsidiana" | "perla" | "brasa" | "amatista"

const reducido = () => matchMedia("(prefers-reduced-motion: reduce)").matches
const q = (n: number, d = 0) => `Q${n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`

/** Facetas del vidrio: puntos, brillo en reposo y cuánto cambia al inclinarse. */
const FACETAS: [string, number, number][] = [
  ["0,0 330,0 210,190 0,260", 0.07, 0.1],
  ["330,0 620,0 520,150 210,190", 0.03, -0.05],
  ["620,0 860,0 860,120 520,150", 0.11, 0.12],
  ["0,260 210,190 300,380 0,470", 0.02, -0.06],
  ["210,190 520,150 560,330 300,380", 0.055, 0.14],
  ["520,150 860,120 860,330 560,330", 0.02, -0.08],
  ["0,470 300,380 380,542 0,542", 0.06, 0.09],
  ["300,380 560,330 640,542 380,542", 0.012, -0.05],
  ["560,330 860,330 860,542 640,542", 0.05, 0.13],
]

/** Tarjeta de vidrio tallado. Se inclina siguiendo el puntero y, si no hay, se mece despacio. */
export function Tarjeta({
  acabado = "obsidiana",
  marca = MARCA,
  numero = "4242 4242 4242 4242",
  nombre = "Ana López",
  vence = "12/29",
  cvv = "123",
  volteada = false,
  viva = true,
  className,
  style,
}: {
  acabado?: Acabado
  marca?: string
  numero?: string
  nombre?: string
  vence?: string
  cvv?: string
  /** Muestra el reverso. */
  volteada?: boolean
  /** Se mueve sola y con el puntero. */
  viva?: boolean
  className?: string
  style?: CSSProperties
}) {
  const caja = useRef<HTMLDivElement>(null)
  useInclina(caja, viva)
  return (
    <div ref={caja} aria-hidden="true" data-acabado={acabado} data-volteada={volteada || undefined} className={cn("pg-tarjeta", className)} style={style}>
      <div className="pg-cuerpo">
        <div className="pg-cara">
          <svg className="pg-facetas" viewBox="0 0 860 542" preserveAspectRatio="none">
            {FACETAS.map(([p, b, k]) => (
              <polygon key={p} points={p} style={{ "--b": b, "--k": k } as CSSProperties} />
            ))}
          </svg>
          <span className="pg-iris" />
          <span className="pg-brillo" />
          <span className="pg-marca">
            {marca === MARCA && <Disco className="size-[7.4cqw]" />}
            {marca}
          </span>
          <svg className="pg-ondas" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
            <path d="M7 8.5a7.5 7.5 0 0 1 0 7M10.8 6.4a12 12 0 0 1 0 11.2M14.6 4.3a16.6 16.6 0 0 1 0 15.4" />
          </svg>
          <Chip />
          <span className="pg-numero">{numero}</span>
          <span className="pg-nombre">{nombre}</span>
          <span className="pg-vence">{vence}</span>
        </div>
        <div className="pg-cara pg-atras">
          <span className="pg-banda" />
          <span className="pg-firma">
            <i>{cvv}</i>
          </span>
          <span className="pg-iris" />
        </div>
      </div>
    </div>
  )
}

const Chip = () => (
  <svg className="pg-chip" viewBox="0 0 56 42" fill="none">
    <rect x=".6" y=".6" width="54.8" height="40.8" rx="7.4" fill="url(#pg-oro)" stroke="#8a6a2f" strokeOpacity=".55" />
    <path d="M1 14h15c3 0 5 2 5 5v4c0 3-2 5-5 5H1M55 14H40c-3 0-5 2-5 5v4c0 3 2 5 5 5h15M21 21h14M28 1v13.5M28 27.5V41" stroke="#6d5221" strokeOpacity=".6" strokeWidth="1.2" />
    <defs>
      <linearGradient id="pg-oro" x1="0" y1="0" x2="56" y2="42" gradientUnits="userSpaceOnUse">
        <stop stopColor="#f6dfa6" />
        <stop offset=".45" stopColor="#cfa85a" />
        <stop offset="1" stopColor="#f0d391" />
      </linearGradient>
    </defs>
  </svg>
)

/** Escribe --x y --y (de -1 a 1) con un resorte: hacia dónde está inclinada la tarjeta. */
function useInclina(ref: RefObject<HTMLElement | null>, viva: boolean) {
  useEffect(() => {
    const el = ref.current
    if (!el || !viva || reducido()) return
    let pedido = 0
    let antes = 0
    const meta = { x: 0, y: 0, con: 0 }
    const s = { x: 0, y: 0, vx: 0, vy: 0, con: 0 }
    const paso = (t: number) => {
      const dt = Math.min((t - (antes || t - 16)) / 1000, 0.04)
      antes = t
      s.con += (meta.con - s.con) * (1 - Math.exp(-dt * 5))
      const x = mez(Math.sin(t / 1700) * 0.46, meta.x, s.con)
      const y = mez(Math.sin(t / 2350 + 1) * 0.42, meta.y, s.con)
      s.vx += ((x - s.x) * 75 - s.vx * 13) * dt
      s.vy += ((y - s.y) * 75 - s.vy * 13) * dt
      s.x += s.vx * dt
      s.y += s.vy * dt
      el.style.setProperty("--x", s.x.toFixed(4))
      el.style.setProperty("--y", s.y.toFixed(4))
      pedido = requestAnimationFrame(paso)
    }
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(pedido)
      antes = 0
      if (e.isIntersecting) pedido = requestAnimationFrame(paso)
    })
    io.observe(el)
    // El puntero se sigue en una zona más grande que la tarjeta, para que reaccione antes de tocarla.
    const zona = el.closest<HTMLElement>("[data-pago]") ?? el
    const mueve = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      const r = el.getBoundingClientRect()
      const lim = (v: number) => Math.min(1, Math.max(-1, v))
      meta.x = lim((e.clientX - r.left - r.width / 2) / (r.width * 0.75))
      meta.y = lim((e.clientY - r.top - r.height / 2) / (r.height * 0.95))
      meta.con = 1
    }
    const sale = () => {
      meta.con = 0
    }
    zona.addEventListener("pointermove", mueve)
    zona.addEventListener("pointerleave", sale)
    return () => {
      cancelAnimationFrame(pedido)
      io.disconnect()
      zona.removeEventListener("pointermove", mueve)
      zona.removeEventListener("pointerleave", sale)
    }
  }, [ref, viva])
}
const mez = (a: number, b: number, k: number) => a + (b - a) * k

const NUMERO = "4242424242424242"
const VENCE = "1229"
const CVV = "123"
const TODO = NUMERO.length + VENCE.length + CVV.length
const CUOTAS = [1, 3, 6, 12]
type Paso = "espera" | "escribe" | "lista" | "procesa" | "listo"

/** El pago completo, de muestra: la tarjeta se llena sola, se eligen las cuotas y se aprueba. */
export function HojaPago({
  articulo,
  detalle,
  precio,
  acabado,
  marca,
  tono = "claro",
  className,
  final,
}: {
  articulo: string
  /** Segundo renglón: color, capacidad o tienda. */
  detalle: string
  precio: number
  acabado?: Acabado
  /** Nombre en la tarjeta. */
  marca?: string
  /** "tienda" usa los colores de la paleta de la tienda. */
  tono?: "claro" | "oscuro" | "tienda"
  className?: string
  /** Qué se ofrece después de aprobar el pago. */
  final?: ReactNode
}) {
  const caja = useRef<HTMLDivElement>(null)
  const [paso, setPaso] = useState<Paso>("espera")
  const [n, setN] = useState(0)
  const [cuotas, setCuotas] = useState(1)

  // Empieza a llenarse cuando ya se ve.
  useEffect(() => {
    if (paso !== "espera") return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setPaso("escribe"), { threshold: 0.55 })
    io.observe(caja.current!)
    return () => io.disconnect()
  }, [paso])

  useEffect(() => {
    if (paso === "escribe") {
      if (reducido()) {
        setN(TODO)
        setPaso("lista")
        return
      }
      if (n >= TODO) {
        const t = setTimeout(() => setPaso("lista"), 520)
        return () => clearTimeout(t)
      }
      // Cada grupo de números lleva una pausa corta, como quien lee la tarjeta y escribe.
      const pausa = n === 0 ? 700 : n === NUMERO.length + VENCE.length ? 620 : n < NUMERO.length && n % 4 === 0 ? 190 : n === NUMERO.length ? 300 : 62
      const t = setTimeout(() => setN(n + 1), pausa)
      return () => clearTimeout(t)
    }
    if (paso === "procesa") {
      const t = setTimeout(() => setPaso("listo"), reducido() ? 300 : 1700)
      return () => clearTimeout(t)
    }
  }, [paso, n])

  const num = NUMERO.slice(0, n).padEnd(16, "•").replace(/(.{4})(?=.)/g, "$1 ")
  const v = VENCE.slice(0, Math.max(0, n - NUMERO.length))
  const vence = v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v
  const c = CVV.slice(0, Math.max(0, n - NUMERO.length - VENCE.length))
  const enCvv = paso === "escribe" && n >= NUMERO.length + VENCE.length
  const campo = n < NUMERO.length ? 0 : n < NUMERO.length + VENCE.length ? 1 : 2
  const listo = paso === "listo"

  return (
    <div ref={caja} data-pago="" data-tono={tono} data-paso={paso} role="group" aria-label={`Muestra de pago con tarjeta: ${articulo}`} className={cn("pg-hoja", className)}>
      <Tarjeta acabado={acabado} marca={marca} numero={num} vence={vence || "MM/AA"} cvv={c} volteada={enCvv} className="pg-arriba" />
      <div className="pg-panel">
        <div className="pg-datos" inert={listo}>
          <div className="pg-cabeza">
            <p>
              <b>{articulo}</b>
              <span>{detalle}</span>
            </p>
            <strong>{q(precio)}</strong>
          </div>
          <div className="pg-campos" aria-hidden="true">
            <Campo etiqueta="Número de tarjeta" activo={paso === "escribe" && campo === 0} lleno={n > 0}>
              {n ? num.replace(/[• ]+$/, "") : "0000 0000 0000 0000"}
            </Campo>
            <Campo etiqueta="Vence" activo={paso === "escribe" && campo === 1} lleno={!!vence}>
              {vence || "MM/AA"}
            </Campo>
            <Campo etiqueta="CVV" activo={enCvv} lleno={!!c}>
              {c ? "•".repeat(c.length) : "123"}
            </Campo>
          </div>
          <div role="radiogroup" aria-label="Cuotas" className="pg-cuotas">
            {CUOTAS.map((k) => (
              <label key={k}>
                <input type="radio" name={`cuotas-${articulo}`} checked={cuotas === k} onChange={() => setCuotas(k)} />
                <span>{k === 1 ? "1 pago" : k}</span>
              </label>
            ))}
          </div>
          <p className="pg-cuanto" aria-live="polite">
            {cuotas === 1 ? `Un solo pago de ${q(precio)}` : `${cuotas} cuotas de ${q(precio / cuotas, 2)}`}
          </p>
          <button type="button" className="pg-pagar" disabled={paso !== "lista"} onClick={() => setPaso("procesa")}>
            {paso === "procesa" ? (
              <>
                <i className="pg-gira" /> Procesando
              </>
            ) : (
              <>
                <Lock className="size-4" strokeWidth={2.2} aria-hidden="true" /> Pagar {q(precio)}
              </>
            )}
          </button>
          <p className="pg-nota">Es una muestra: los datos son de prueba y no se cobra nada.</p>
        </div>
        <div className="pg-listo" inert={!listo} aria-hidden={!listo}>
          <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <circle cx="32" cy="32" r="29" />
            <path d="m20 33 8.4 8.2L44.5 24" />
          </svg>
          <p role="status">
            {listo && (
              <>
                <b>Pago aprobado</b>
                <span>
                  {q(precio)}
                  {cuotas > 1 && ` en ${cuotas} cuotas`}, con la tarjeta terminada en 4242
                </span>
              </>
            )}
          </p>
          {final}
          <button
            type="button"
            className="pg-otra"
            onClick={() => {
              setN(0)
              setCuotas(1)
              setPaso("escribe")
            }}
          >
            <RotateCcw className="size-3.5" aria-hidden="true" /> Verlo otra vez
          </button>
        </div>
      </div>
    </div>
  )
}

/** La misma hoja en una ventana: en celular sube desde abajo. Se cierra con Escape, la X o tocando afuera. */
export function VentanaPago({ abierta, cerrar, ...hoja }: { abierta: boolean; cerrar: () => void } & Parameters<typeof HojaPago>[0]) {
  const d = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = d.current!
    if (abierta && !el.open) el.showModal()
    if (!abierta && el.open) el.close()
    if (!abierta) return
    // La página de atrás se queda quieta mientras tanto.
    const antes = document.documentElement.style.overflow
    document.documentElement.style.overflow = "hidden"
    return () => {
      document.documentElement.style.overflow = antes
    }
  }, [abierta])
  return (
    <dialog ref={d} className="pg-ventana" aria-label="Pagar con tarjeta" onClose={cerrar} onClick={(e) => e.target === d.current && cerrar()}>
      <button type="button" className="pg-cierra" onClick={cerrar} aria-label="Cerrar">
        <X className="size-5" />
      </button>
      {abierta && <HojaPago {...hoja} />}
    </dialog>
  )
}

const Campo = ({ etiqueta, activo, lleno, children }: { etiqueta: string; activo: boolean; lleno: boolean; children: ReactNode }) => (
  <span data-activo={activo || undefined} data-lleno={lleno || undefined}>
    <small>{etiqueta}</small>
    <em>{children}</em>
  </span>
)
