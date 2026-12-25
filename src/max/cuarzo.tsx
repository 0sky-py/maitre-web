import { StrictMode, useRef, useState } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/inter/opsz.css"
import "../index.css"
import "./max.css"
import { verFoto } from "@/armar/fotos"
import { irASeccion } from "@/lib/seccion"
import { cn } from "@/lib/utils"
import { Cine, type Toma } from "./cine"
import { claves, mezcla, tramo, type Medida } from "./motor"
import { Acercamientos, BotonComprar, Ficha, Franja, Llamado, PieMax, Producto } from "./partes"
import { Baja, Ventana } from "./ventana"

const LAGO = "u:1528543010705-e7e75169b717"

const tomas: Toma[] = [
  { de: 0, a: 0.17, titulo: "Ninguno es igual a otro.", texto: "Cada espalda sale de una veta distinta. La tuya no existe dos veces.", lado: "izq", cuadro: 0.12 },
  { de: 0.24, a: 0.44, titulo: "Por dentro también se ve bien.", texto: "Tres cámaras en un hexágono, carga magnética y una batería de 5,200 mAh.", lado: "der", cuadro: 0.48 },
  { de: 0.485, a: 0.59, titulo: "Todo eso, en 7.8 milímetros.", lado: "der", cuadro: 0.78 },
  { de: 0.62, a: 0.735, titulo: "Enciéndelo.", lado: "izq", cuadro: 1 },
]

// La pantalla dentro del último cuadro, medida desde el modelo: ancho, alto y esquina, en proporción al alto del cuadro.
const PANTALLA = { w: 0.3882, h: 0.837, r: 0.052 }
const ENTRA = 0.755
const LLENA = 0.88

/** Tamaño del teléfono cerrado en celular: en pantallas bajas se achica para dejarle lugar al texto. */
const cerrado = (m: Medida, ideal: number) => Math.min(ideal, Math.max(1.12, (m.h - 200) / (m.w * 0.86)))

function Pagina() {
  const foto = useRef<HTMLDivElement>(null)
  const pie = useRef<HTMLDivElement>(null)
  const lente = useRef<HTMLSpanElement>(null)

  const pinta = (p: number, m: Medida, c: { x: number; y: number; w: number; h: number }) => {
    const el = foto.current
    if (!el) return
    const luz = tramo(p, 0.685, 0.725)
    el.style.opacity = String(luz)
    el.style.visibility = luz < 0.01 ? "hidden" : "visible"
    if (luz >= 0.01) {
      // La foto está recortada a la pantalla del teléfono y el recorte crece hasta llenar la ventana.
      const e = tramo(p, ENTRA, LLENA)
      const w = mezcla(c.h * PANTALLA.w, m.w, e)
      const h = Math.min(mezcla(c.h * PANTALLA.h, m.h, e), m.h)
      const cy = mezcla(c.y + c.h / 2, m.h / 2, e)
      const t = Math.max(0, cy - h / 2)
      const cx = mezcla(c.x + c.w / 2, m.w / 2, e)
      const l = Math.max(0, cx - w / 2)
      el.style.clipPath = `inset(${t}px ${Math.max(0, m.w - cx - w / 2)}px ${Math.max(0, m.h - cy - h / 2)}px ${l}px round ${(1 - e) * PANTALLA.r * c.h}px)`
      const img = el.firstElementChild as HTMLElement
      img.style.transform = `translate(${cx - m.w / 2}px, ${(1 - e) * (cy - m.h / 2)}px) scale(${mezcla((h / m.h) * 1.02, 1.04, e) - 0.04 * tramo(p, LLENA, 1)})`
      if (lente.current) {
        lente.current.style.opacity = String(1 - tramo(e, 0.1, 0.6))
        lente.current.style.transform = `translate(calc(-50% + ${cx - m.w / 2}px), ${t + 0.0295 * c.h}px) scale(${c.h / 900})`
      }
    }
    if (pie.current) {
      const v = tramo(p, 0.885, 0.93)
      pie.current.style.opacity = String(v)
      pie.current.style.transform = `translateY(${(1 - v) * 30}px)`
    }
  }

  return (
    <div className="max max-cuarzo">
      <Franja nombre="Cuarzo" que="un teléfono" />
      <main id="inicio">
        <Ventana
          nombre="Cuarzo"
          corte={{ ancho: ["CUARZO"], alto: ["CU", "AR", "ZO"], entrada: "Z" }}
          letra={{ peso: 750, familia: '"Inter Variable"' }}
          espacio={-0.045}
          foto={(_, movil) => `../max/cuarzo/piedra${movil ? "-c" : ""}.webp`}
          foco={{
            pc: [
              { x: 0.62, y: 0.52, zoom: 1.28 },
              { x: 0.32, y: 0.5, zoom: 1.5 },
            ],
            cel: [
              { x: 0.5, y: 0.42, zoom: 1.1 },
              { x: 0.5, y: 0.66, zoom: 1.45 },
            ],
          }}
          fondo="#fff"
          luz={[
            [0, "rgba(228, 206, 250, 0.42)"],
            [0.45, "rgba(176, 136, 222, 0.3)"],
            [1, "rgba(104, 58, 168, 0.18)"],
          ]}
          inicio={<Baja className="text-white">Primero fue una piedra.</Baja>}
          final={
            <p className="text-[19px] font-medium text-balance md:text-[24px]">
              Ahora es un teléfono. <span className="text-suave">Desde Q8,990.</span>
            </p>
          }
        />
        <Producto
          nombre="Cuarzo"
          precio="Desde Q8,990"
          enlaces={[
            ["Diseño", "#diseno"],
            ["Colores", "#colores"],
            ["Ficha técnica", "#ficha"],
          ]}
        />
        <Cine
          id="diseno"
          className="-mt-[52px]"
          nombre="cuarzo"
          total={120}
          largo={9.6}
          fondo="#ffffff"
          tomas={tomas}
          pelicula={[
            [0, 0],
            [0.42, 0.62],
            [0.5, 0.785],
            [0.59, 0.835],
            [0.67, 1],
            [1, 1],
          ]}
          pc={{
            zoom: [
              [0, 0.98],
              [0.16, 0.98],
              [0.28, 1.06],
              [0.38, 1.06],
              [0.5, 0.94],
              [ENTRA, 0.94],
              [LLENA, 1.2],
            ],
            x: [
              [0, 0.15],
              [0.17, 0.15],
              [0.27, -0.17],
              [0.44, -0.17],
              [0.55, -0.08],
              [0.63, 0.09],
              [0.73, 0.09],
              [0.79, 0],
            ],
          }}
          cel={{
            zoom: (p, m) =>
              p < ENTRA
                ? claves(p, [
                    [0, cerrado(m, 1.5)],
                    [0.17, cerrado(m, 1.5)],
                    [0.27, 1.36],
                    [0.42, 1.36],
                    [0.52, cerrado(m, 1.6)],
                    [0.66, cerrado(m, 1.6)],
                  ])
                : mezcla(cerrado(m, 1.6), m.h / m.w / PANTALLA.h, tramo(p, ENTRA, LLENA)),
            despeja: [
              [0.17, 0.43],
              [0.28, 0.36],
              [0.42, 0.36],
              [0.52, 0.45],
              [0.62, 0.38],
              [ENTRA, 0.38],
              [LLENA, 0],
            ],
            y: [
              [0, 0.17],
              [0.17, 0.17],
              [0.27, 0.12],
              [0.42, 0.12],
              [0.52, 0.11],
              [ENTRA, 0.11],
              [LLENA, 0],
            ],
          }}
          alPintar={pinta}
          encima={
            <>
              <div ref={foto} className="absolute inset-0 overflow-hidden opacity-0">
                <img src={verFoto(LAGO, 1800, 0)} srcSet={[900, 1400, 2000, 2600].map((w) => `${verFoto(LAGO, w, 0)} ${w}w`).join(", ")} sizes="max(100vw, 134vh)" alt="Muelle en el lago de Atitlán al amanecer, con un volcán al fondo" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover object-[48%_50%]" />
                <span ref={lente} aria-hidden="true" className="absolute top-0 left-1/2 size-[18px] origin-top rounded-full bg-black" />
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/70 to-transparent" />
              </div>
              <div ref={pie} className="toma toma-centro toma-abajo text-white opacity-0">
                <h2 className="max-titulo">Cabe un amanecer entero.</h2>
                <p className="max-texto text-white/80">Pantalla de 6.4 pulgadas que llega a 2,800 nits, para que la veas a pleno sol.</p>
              </div>
            </>
          }
        />
        <Colores />
        <Acercamientos
          titulo="De cerca."
          resto="Donde se nota el trabajo."
          carpeta="cuarzo"
          fondo="#f5f5f7"
          fotos={[
            { src: "camaras", titulo: "Un hexágono, como el cristal.", texto: "El cuarzo crece en prismas de seis lados. Las cámaras también.", ancha: true },
            { src: "canto", titulo: "Metal del mismo tono.", texto: "El marco se tiñe con el color de tu piedra." },
            { src: "puerto", titulo: "Un solo puerto.", texto: "USB-C, con altavoz a los dos lados.", ancha: true },
            { src: "bobina", titulo: "Carga sin buscarle el lugar.", texto: "Dieciséis imanes lo acomodan solo." },
          ]}
        />
        <Ficha
          titulo="Ficha técnica"
          datos={[
            ["Pantalla", "OLED de 6.4 pulgadas, 120 Hz"],
            ["Cámaras", "Tres de 50 megapíxeles: principal, ultra gran angular y zoom de 5x"],
            ["Procesador", "CZ1 de 3 nanómetros"],
            ["Memoria", "12 GB"],
            ["Batería", "5,200 mAh, con carga magnética de 25 W"],
            ["Medidas", "151 x 73 x 7.8 mm"],
            ["Peso", "189 g"],
            ["Resistencia", "IP68, agua y polvo"],
          ]}
          nota="Datos de ejemplo de un producto que no existe."
        />
        <Llamado nombre="Cuarzo" otra={{ nombre: "Volcán X", href: "volcan.html" }} />
      </main>
      <PieMax>Cuarzo es un producto ficticio, modelado en 3D para este ejemplo. La foto del lago de Atitlán es de Mathijs Beks, en Unsplash.</PieMax>
    </div>
  )
}

const piedras = [
  { id: "amatista", nombre: "Amatista", dato: "El violeta viene del hierro que quedó atrapado en el cristal.", tono: "#7d5bb0", placa: "#f3eff9" },
  { id: "rosa", nombre: "Rosa", dato: "Fibras tan finas que no se ven le dan ese rosado lechoso.", tono: "#d58c91", placa: "#fbf1f1" },
  { id: "ahumado", nombre: "Ahumado", dato: "La radiación natural de la roca lo fue oscureciendo.", tono: "#564e49", placa: "#f1f0ef" },
  { id: "citrino", nombre: "Citrino", dato: "El mismo hierro de la amatista, pero oxidado.", tono: "#d49a3c", placa: "#fbf5ea" },
]
const memorias = [
  { gb: "256 GB", precio: 8990 },
  { gb: "512 GB", precio: 10490 },
  { gb: "1 TB", precio: 12490 },
]

/** Colores, capacidad y compra en el mismo lugar: la página cambia de tono con la piedra. */
function Colores() {
  const [k, setK] = useState(0)
  const [g, setG] = useState(0)
  const c = piedras[k]
  return (
    <section id="colores" className="-scroll-mt-18 transition-colors duration-700" style={{ background: c.placa, "--muted-foreground": "#5d5d64" } as React.CSSProperties}>
      <div className="contenido grid items-center gap-x-16 gap-y-6 py-20 md:grid-cols-2 md:py-28">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[560px] max-md:max-w-[340px]">
          {piedras.map((x, i) => (
            <img key={x.id} src={`../max/cuarzo/${x.id}.webp`} alt={i === k ? `Cuarzo en color ${x.nombre.toLowerCase()}` : ""} aria-hidden={i !== k} loading="lazy" decoding="async" className={cn("absolute inset-0 size-full object-contain transition-opacity duration-500", i === k ? "opacity-100" : "opacity-0")} />
          ))}
        </div>
        <div id="comprar" className="scroll-mt-4">
          <h2 className="max-titulo">Cuatro cuarzos.</h2>
          <p className="max-texto min-h-[4.3em]">
            <strong className="font-semibold text-foreground">{c.nombre}.</strong> {c.dato}
          </p>
          <div role="radiogroup" aria-label="Color" className="mt-6 flex gap-3.5">
            {piedras.map((x, i) => (
              <label key={x.id} className="relative size-11 cursor-pointer rounded-full ring-offset-3 transition has-checked:ring-2 has-focus-visible:ring-3" style={{ background: x.tono, "--tw-ring-color": x.tono, "--tw-ring-offset-color": c.placa } as React.CSSProperties}>
                <input type="radio" name="color" checked={i === k} onChange={() => setK(i)} className="absolute inset-0 cursor-pointer opacity-0" aria-label={x.nombre} />
              </label>
            ))}
          </div>
          <div role="radiogroup" aria-label="Capacidad" className="mt-9 grid max-w-md grid-cols-3 gap-2.5">
            {memorias.map((x, i) => (
              <label key={x.gb} className="relative grid cursor-pointer gap-0.5 rounded-2xl border border-foreground/15 bg-white/60 px-3.5 py-3 transition has-checked:border-foreground has-checked:bg-white has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
                <input type="radio" name="capacidad" checked={i === g} onChange={() => setG(i)} className="absolute inset-0 cursor-pointer opacity-0" />
                <span className="text-[16px] font-semibold">{x.gb}</span>
                <span className="text-[14px] text-suave tabular-nums">Q{x.precio.toLocaleString("en-US")}</span>
              </label>
            ))}
          </div>
          <p className="mt-8 mb-5 text-[17px]" aria-live="polite">
            <span className="text-[26px] font-semibold tracking-[-0.03em] tabular-nums">Q{memorias[g].precio.toLocaleString("en-US")}</span> <span className="text-suave">o Q{(memorias[g].precio / 12).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} al mes en 12 cuotas</span>
          </p>
          <BotonComprar>
            Comprar en {c.nombre.toLowerCase()}, {memorias[g].gb}
          </BotonComprar>
        </div>
      </div>
    </section>
  )
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Pagina />
  </StrictMode>
)

irASeccion()
