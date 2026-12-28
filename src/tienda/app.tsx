import { StrictMode, useEffect, useMemo } from "react"
import { createRoot } from "react-dom/client"
import type { PlantillaId } from "@/armar/tipos"
import { MARCA } from "@/lib/marca"
import { ArmaTuPC, useHayArma } from "./arma"
import { Bolsa } from "./bolsa"
import { BarraComparar, Comparacion } from "./comparar"
import { useCarga, type Origen } from "./datos"
import { ProveedorTienda, useTienda } from "./estado"
import { Lista } from "./lista"
import { Pie } from "./marco"
import { ContextoPiel, usePiel, type Piel } from "./piel"

const PLANTILLA = document.documentElement.dataset.plantilla as PlantillaId

function App() {
  const c = useCarga(PLANTILLA)
  if (c.fase === "cargando") return null
  if (c.fase === "aviso")
    return (
      <main className="grid min-h-svh place-content-center justify-items-center gap-3 p-6 text-center">
        <h1 className="t-titulo">{c.titulo}</h1>
        <p className="max-w-md text-suave">{c.texto}</p>
        {c.reintentar && (
          <button type="button" onClick={() => location.reload()} className="mt-4 h-11 rounded-boton bg-boton px-6 font-medium text-sobre">
            Intentar de nuevo
          </button>
        )}
      </main>
    )
  return (
    <ProveedorTienda sitio={c.sitio} origen={c.origen} vista={c.vista}>
      <Tienda vista={c.vista} />
    </ProveedorTienda>
  )
}

function Tienda({ vista }: { vista: boolean }) {
  const { sitio, ruta, productos, origen, avisoActual, ir, conBolsa } = useTienda()
  const { tecnica, Barra, Inicio, Producto, avisoPropio } = usePiel()
  const hayArma = useHayArma() && !!tecnica

  // Colores de la paleta elegida.
  const paleta = useMemo(() => {
    const p = window.MaitrePlantillas?.[PLANTILLA]?.paletas ?? []
    return p.find((x) => x.id === sitio.paleta) ?? p[0]
  }, [sitio.paleta])
  useEffect(() => {
    const h = document.documentElement
    const { "--modo": modo, ...vars } = paleta?.vars ?? {}
    for (const [k, v] of Object.entries(vars)) h.style.setProperty(k, v)
    h.classList.toggle("oscuro", modo === "dark")
    h.style.colorScheme = modo ?? "light"
  }, [paleta])

  // Título de la pestaña según lo que se ve.
  useEffect(() => {
    const p = ruta.v === "producto" ? productos.find((x) => x.id === ruta.id)?.nombre : ruta.v === "categoria" ? sitio.menu.find((x) => x.id === ruta.id)?.nombre : ruta.v === "arma" ? "Arma tu PC" : ""
    document.title = p ? `${p} | ${sitio.nombre}` : sitio.nombre
  }, [ruta, productos, sitio])

  // El armador puede pedir que se muestre un producto mientras se edita.
  useEffect(() => {
    const m = (e: MessageEvent) => {
      const d = e.data as { type?: string; producto?: string } | null
      if (e.origin !== location.origin || d?.type !== "maitre-ir") return
      ir(d.producto ? { v: "producto", id: d.producto } : { v: "inicio" })
    }
    addEventListener("message", m)
    return () => removeEventListener("message", m)
  })

  return (
    <>
      {!vista && <BarraOrigen origen={origen} nombre={sitio.nombre} />}
      {ruta.v === "inicio" && !avisoPropio && sitio.aviso?.trim() && <p role="region" aria-label="Aviso" className="bg-placa px-5 py-2.5 text-center text-[14px] text-balance">{sitio.aviso}</p>}
      <Barra />
      <main className="min-h-[70svh]">
        {ruta.v === "inicio" ? (
          <Inicio />
        ) : ruta.v === "producto" ? (
          <Producto />
        ) : ruta.v === "arma" && hayArma ? (
          <ArmaTuPC />
        ) : ruta.v === "comparar" ? (
          <Comparacion />
        ) : (
          <Lista />
        )}
      </main>
      <Pie />
      {tecnica && <BarraComparar />}
      {conBolsa && <Bolsa />}
      <p
        role="status"
        className={`pointer-events-none fixed bottom-24 left-1/2 z-[60] -translate-x-1/2 rounded-boton bg-texto px-5 py-3 text-[15px] whitespace-nowrap text-fondo shadow-xl transition duration-300 max-sm:max-w-[90vw] max-sm:rounded-campo max-sm:text-center max-sm:whitespace-normal ${avisoActual ? "opacity-100" : "translate-y-3 opacity-0"}`}
      >
        {avisoActual?.texto}
      </p>
    </>
  )
}

/** Barra de arriba en demos y vistas previas. En la página publicada no aparece. */
function BarraOrigen({ origen, nombre }: { origen: Origen; nombre: string }) {
  if (origen.tipo === "publica" || origen.tipo === "editor") return null
  const b = "inline-flex min-h-9 items-center rounded-boton px-3.5 font-medium transition"
  const armador = "../armar/"
  return (
    <aside aria-label="Sobre esta página" className="barra-demo">
      <span className="mr-auto min-w-0 flex-1">
        {origen.tipo === "demo" ? (
          <>
            {nombre} es una tienda ficticia.<span className="max-md:hidden"> Prueba el buscador, los filtros y la bolsa.</span>
          </>
        ) : (
          `Vista previa de ${nombre}, hecha con ${MARCA}.`
        )}
      </span>
      {origen.tipo === "demo" && (
        <>
          <a href="../" className={`${b} bg-white/12 hover:bg-white/20 max-sm:hidden`}>
            Volver
          </a>
          <a href={`${armador}?plantilla=${PLANTILLA}`} className={`${b} bg-white text-black hover:bg-white/90`}>
            Usar esta plantilla
          </a>
        </>
      )}
      {origen.tipo === "local" && (
        <>
          <a href={`${armador}?id=${encodeURIComponent(origen.id)}`} className={`${b} bg-white/12 hover:bg-white/20`}>
            Editar
          </a>
          <a href={`${armador}?id=${encodeURIComponent(origen.id)}#enviar`} className={`${b} bg-white text-black hover:bg-white/90`}>
            Publicar
          </a>
        </>
      )}
      {origen.tipo === "enlace" && (
        <a href={`${armador}#c=${origen.c}`} className={`${b} bg-white text-black hover:bg-white/90`}>
          Abrir en el armador
        </a>
      )}
    </aside>
  )
}

/** Arranca la tienda con el aspecto de una plantilla. */
export function montar(piel: Piel) {
  document.documentElement.classList.toggle("vista", location.hash.startsWith("#vista"))
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ContextoPiel value={piel}>
        <App />
      </ContextoPiel>
    </StrictMode>
  )
}
