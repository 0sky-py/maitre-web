import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react"

import { Telefono as Marco } from "@/componentes/equipos"
import type { DatosPlantilla, Sitio } from "./tipos"

/** La plantilla real dentro de un iframe; cada cambio le llega al instante. */
export function VistaIframe({ sitio, mira, className, style }: { sitio: Sitio; /** Producto que se está editando: la tienda lo muestra. */ mira?: string; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLIFrameElement>(null)
  const [lista, setLista] = useState(false)
  const src = useMemo(() => new URL(`../demos/${sitio.plantilla}.html#vista-editor`, document.baseURI).href, [sitio.plantilla])

  useEffect(() => setLista(false), [src])
  useEffect(() => {
    if (!lista) return
    const t = window.setTimeout(() => ref.current?.contentWindow?.postMessage({ type: "maitre-sitio", sitio }, location.origin), 90)
    return () => window.clearTimeout(t)
  }, [sitio, lista])

  const antes = useRef<string | undefined>(undefined)
  useEffect(() => {
    if (!lista || antes.current === mira) return
    antes.current = mira
    const t = window.setTimeout(() => ref.current?.contentWindow?.postMessage({ type: "maitre-ir", producto: mira }, location.origin), 160)
    return () => window.clearTimeout(t)
  }, [mira, lista])

  return <iframe ref={ref} src={src} onLoad={() => setLista(true)} title={`Vista previa de ${sitio.nombre || "tu página"}`} className={className} style={style} />
}

const claro = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return r * 0.299 + g * 0.587 + b * 0.114 > 150
}

/** La página en un teléfono, a escala, para la columna derecha en computadora. */
export function Telefono({ sitio, datos, mira }: { sitio: Sitio; datos: DatosPlantilla | null; mira?: string }) {
  const pantalla = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0)
  useLayoutEffect(() => {
    const el = pantalla.current
    if (!el) return
    const medir = () => setK(el.clientWidth / 390)
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // La barra de la hora toma el color de la parte de arriba de la página, como en un celular.
  const pal = datos?.id === sitio.plantilla ? (datos.paletas.find((p) => p.id === sitio.paleta) ?? datos.paletas[0]) : undefined
  const aviso = !!(sitio.aviso ?? datos?.sitio.aviso)?.trim()
  const arriba = sitio.plantilla === "lona" ? (aviso ? "--texto" : "--marca") : aviso ? "--placa" : "--fondo"
  const fondo = pal?.vars[arriba] ?? pal?.muestra[0] ?? "#000000"
  const techo = /^#[0-9a-f]{6}$/i.test(fondo) ? { fondo, tinta: claro(fondo) ? "#000000" : "#ffffff" } : { fondo: "#000000", tinta: "#ffffff" }
  return (
    <Marco techo={techo} className="drop-shadow-[0_26px_40px_rgba(0,0,0,0.25)]">
      <div ref={pantalla} className="absolute inset-0">
        <VistaIframe sitio={sitio} mira={mira} className="block origin-top-left border-0" style={{ width: 390, height: 790, transform: `scale(${k})` }} />
      </div>
    </Marco>
  )
}

/** true cuando la pantalla es de computadora (columna con el teléfono). */
export function useEscritorio() {
  const q = "(min-width: 1024px)"
  const [si, setSi] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const cambio = () => setSi(m.matches)
    m.addEventListener("change", cambio)
    return () => m.removeEventListener("change", cambio)
  }, [])
  return si
}
