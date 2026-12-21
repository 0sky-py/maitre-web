import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react"

import { Iphone } from "@/components/magicui/iphone"
import { StatusBar } from "@/components/status-bar"
import type { Sitio } from "./tipos"

/** La plantilla real dentro de un iframe; cada cambio le llega al instante. */
export function VistaIframe({ sitio, className, style }: { sitio: Sitio; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLIFrameElement>(null)
  const [lista, setLista] = useState(false)
  const src = useMemo(() => new URL(`../demos/${sitio.plantilla}.html#vista-editor`, document.baseURI).href, [sitio.plantilla])

  useEffect(() => setLista(false), [src])
  useEffect(() => {
    if (!lista) return
    const t = window.setTimeout(() => ref.current?.contentWindow?.postMessage({ type: "maitre-sitio", sitio }, location.origin), 90)
    return () => window.clearTimeout(t)
  }, [sitio, lista])

  return (
    <iframe
      ref={ref}
      src={src}
      onLoad={() => setLista(true)}
      title={`Vista previa de ${sitio.nombre || "tu página"}`}
      className={className}
      style={style}
    />
  )
}

/** La página en un iPhone, a escala, para la columna derecha en computadora. */
export function Telefono({ sitio }: { sitio: Sitio }) {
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
  return (
    <Iphone
      tone="dark"
      interactive
      screenRef={pantalla}
      className="drop-shadow-[0_24px_36px_rgba(48,12,18,0.3)]"
      screen={
        <div className="flex flex-col bg-black" style={{ width: 390, height: 844, transform: `scale(${k})`, transformOrigin: "0 0" }}>
          <StatusBar />
          <VistaIframe sitio={sitio} className="block border-0 bg-black" style={{ width: 390, height: 790 }} />
        </div>
      }
    />
  )
}

/** true cuando la pantalla es de computadora (columna con el iPhone). */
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
