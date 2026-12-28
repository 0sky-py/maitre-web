import { StrictMode, useRef, type CSSProperties } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/inter/opsz.css"
import "../index.css"
import "./max.css"
import { verFoto } from "@/armar/fotos"
import { irASeccion } from "@/lib/seccion"
import { cn } from "@/lib/utils"
import { Cine, Sombra, type Toma } from "./cine"
import { tramo, useEscena } from "./motor"
import { Acercamientos, BotonComprar, Ficha, Franja, Frase, Llamado, PieMax, Producto } from "./partes"
import { Baja, Ventana } from "./ventana"

const FUEGO = "u:1768452523244-11bba3ab7d51"

const tomas: Toma[] = [
  { de: 0, a: 0.17, titulo: "Fría, es una piedra.", texto: "Aluminio y vidrio negro, cortados en facetas como la obsidiana.", lado: "centro", cuadro: 0.1 },
  { de: 0.2, a: 0.39, titulo: "Con carga, despierta.", texto: "Tres ventiladores de 100 mm. El del centro gira al revés, para que el aire no se estorbe.", lado: "centro", cuadro: 0.3 },
  { de: 0.45, a: 0.69, titulo: "Respira por todos lados.", texto: "131 aletas de aluminio y siete tubos de cobre sacan el calor antes de que lo notes.", lado: "der", cuadro: 0.62 },
  { de: 0.86, a: 1.1, titulo: "Y al centro, el núcleo.", texto: "Un chip de 30 por 28 milímetros, rodeado de 24 GB de memoria.", lado: "izq", abajo: true, cuadro: 1 },
]

function Pagina() {
  return (
    <div className="max max-volcan dark">
      <Franja nombre="Volcán X" que="una tarjeta de video" />
      <main id="inicio">
        <Ventana
          nombre="Volcán X"
          corte={{ ancho: ["VOLCÁN X"], alto: ["VOL", "CÁN", "X"], entrada: "X" }}
          letra={{ peso: 800, familia: '"Archivo Ancha"' }}
          espacio={-0.035}
          foto={(w) => verFoto(FUEGO, w, 0)}
          foco={{
            pc: [
              { x: 0.5, y: 0.55, zoom: 1.3 },
              { x: 0.5, y: 0.585, zoom: 1.12 },
            ],
            cel: [
              { x: 0.5, y: 0.55, zoom: 1.12 },
              { x: 0.5, y: 0.56, zoom: 1.04 },
            ],
          }}
          fondo="#000"
          luz={[
            [0, "rgba(255, 176, 104, 0.5)"],
            [0.28, "rgba(255, 92, 38, 0.6)"],
            [0.62, "rgba(196, 52, 66, 0.62)"],
            [1, "rgba(134, 84, 178, 0.66)"],
          ]}
          inicio={<Baja>Algo está por despertar.</Baja>}
          final={
            <p className="text-[19px] font-medium text-balance md:text-[24px]">
              Hecha para el calor. <span className="text-suave">Desde Q14,990.</span>
            </p>
          }
        />
        <Producto
          nombre="Volcán X"
          precio="Q14,990"
          enlaces={[
            ["Diseño", "#diseno"],
            ["Rendimiento", "#rendimiento"],
            ["Ficha técnica", "#ficha"],
          ]}
        />
        <Cine
          id="diseno"
          className="-mt-[52px]"
          antes="450%"
          nombre="volcan"
          largo={7.4}
          fondo="#000000"
          tomas={tomas}
          pelicula={[
            [0, 0.045],
            [0.15, 0.105],
            [0.3, 0.25],
            [0.42, 0.38],
            [0.7, 0.71],
            [0.9, 1],
            [1, 1],
          ]}
          luz={[
            [0, 4.4],
            [0.14, 3.6],
            [0.26, 1.8],
            [0.42, 1],
          ]}
          pc={{
            zoom: [
              [0, 1.12],
              [0.38, 1.08],
              [0.5, 0.98],
              [0.72, 0.98],
              [0.92, 1.08],
            ],
            x: [
              [0.36, 0],
              [0.48, -0.14],
              [0.7, -0.14],
              [0.86, 0.1],
            ],
            y: [
              [0, -0.1],
              [0.36, -0.1],
              [0.48, 0],
            ],
            cubre: [
              [0.74, 0],
              [0.9, 1],
            ],
          }}
          cel={{
            zoom: [
              [0, 1.06],
              [0.38, 1.1],
              [0.52, 1.24],
              [0.72, 1.24],
              [0.9, 2.1],
            ],
            cubre: [
              [0.74, 0],
              [0.9, 1],
            ],
            despeja: [
              [0.38, 0.3],
              [0.5, 0.42],
              [0.72, 0.42],
              [0.8, 0],
            ],
            y: [
              [0, 0.06],
              [0.4, 0.06],
              [0.5, 0.12],
              [0.72, 0.12],
              [0.88, -0.06],
            ],
          }}
          encima={<Sombra desde={0.78} />}
        />
        <Frase>La obsidiana nace cuando la lava se enfría de golpe. Volcán X hace eso todo el día, en tu escritorio.</Frase>
        <Rendimiento />
        <Acercamientos
          titulo="De cerca."
          resto="Por si te gusta mirar los detalles."
          carpeta="volcan"
          fondo="#0b0b0c"
          fotos={[
            { src: "facetas", titulo: "Vidrio tallado.", texto: "Cada faceta refleja la luz hacia un lado distinto.", ancha: true },
            { src: "cobre", titulo: "Siete tubos de cobre.", texto: "Cruzan todo el disipador y regresan." },
            { src: "espalda", titulo: "Una espalda que respira.", texto: "El aire la atraviesa por las ranuras.", ancha: true },
            { src: "nombre", titulo: "Un filo que alumbra.", texto: "El nombre se enciende con el primer cuadro del juego." },
          ]}
        />
        <Ficha
          titulo="Ficha técnica"
          datos={[
            ["Memoria", "24 GB GDDR7, 384 bits"],
            ["Frecuencia", "2.9 GHz"],
            ["Consumo", "340 W, con fuente de 850 W"],
            ["Enfriamiento", "3 ventiladores de 100 mm, 131 aletas y 7 tubos de cobre"],
            ["Ruido", "28 dB con carga"],
            ["Salidas", "3 DisplayPort 2.1 y 1 HDMI 2.1"],
            ["Medidas", "336 x 138 x 50 mm"],
            ["Garantía", "3 años"],
          ]}
          nota="Datos de ejemplo de un producto que no existe."
        />
        <section id="comprar" className="contenido grid -scroll-mt-5 items-center gap-6 pb-24 md:grid-cols-[3fr_2fr] md:pb-32">
          <img src="../max/volcan/compra.webp" alt="Volcán X encendida, vista de frente" width={1400} height={1000} loading="lazy" className="w-full" />
          <div>
            <h2 className="max-titulo" style={{ fontSize: "clamp(1.9rem, 1.4rem + 1.8vw, 3rem)" }}>
              Volcán X
            </h2>
            <p className="mt-4 text-[21px] font-medium tabular-nums">Q14,990</p>
            <p className="mt-1 mb-7 text-[17px] text-suave">o Q1,249.17 al mes en 12 cuotas</p>
            <BotonComprar articulo="Volcán X" detalle="24 GB GDDR7" precio={14990} acabado="brasa" tono="oscuro">
              Comprar
            </BotonComprar>
          </div>
        </section>
        <Llamado nombre="Volcán X" otra={{ nombre: "Cuarzo", href: "cuarzo.html" }} />
      </main>
      <PieMax>Volcán X es un producto ficticio, modelado en 3D para este ejemplo. La foto del Volcán de Fuego es de Timothy Cohen, en Unsplash.</PieMax>
    </div>
  )
}

const pruebas = [
  { que: "Cuadros por segundo en 4K", mejor: "Volcán X", a: 142, b: 71, tope: 160, unidad: "" },
  { que: "Ruido con carga", mejor: "Volcán X", a: 28, b: 38, tope: 44, unidad: " dB" },
]

function Rendimiento() {
  const sec = useRef<HTMLElement>(null)
  const caja = useRef<HTMLDivElement>(null)
  useEscena(sec, (p) => caja.current?.style.setProperty("--p", tramo(p, 0.1, 1).toFixed(4)), { entra: true })
  return (
    <section ref={sec} id="rendimiento" className="-scroll-mt-5 py-24 md:py-36">
      <div ref={caja} style={{ "--p": 1 } as CSSProperties}>
        <div className="contenido">
          <h2 className="max-titulo" style={{ fontSize: "clamp(1.62rem, 1rem + 2.95vw, 4.1rem)" }}>
            <span className="block">El doble de cuadros.</span> <span className="block">La mitad de ruido.</span>
          </h2>
          <div className="mt-10 grid gap-10 md:mt-16 md:grid-cols-2 md:gap-16">
            {pruebas.map((t) => (
              <div key={t.que}>
                <h3 className="text-[17px] font-medium text-suave">{t.que}</h3>
                <dl className="mt-5 grid gap-5">
                  {[
                    { n: "Volcán X", v: t.a, propia: true },
                    { n: "La generación anterior", v: t.b, propia: false },
                  ].map((d) => (
                    <div key={d.n} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4">
                      <dt className="text-[17px]">{d.n}</dt>
                      <dd className="text-[21px] tabular-nums" style={{ fontFamily: "var(--letra)", fontWeight: 600 }}>
                        {d.v}
                        {t.unidad}
                      </dd>
                      <dd aria-hidden="true" className="col-span-2 mt-2.5 h-2.5 overflow-hidden rounded-full bg-white/10">
                        <span className={cn("block h-full origin-left rounded-full", d.propia ? "bg-linear-to-r from-[#7a1503] via-[#ff5a1f] to-[#ffc58a]" : "bg-white/45")} style={{ width: `${(d.v / t.tope) * 100}%`, transform: "scaleX(var(--p))" }} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <p className="mt-10 text-[14px] text-suave md:mt-14">Datos de ejemplo. Bajar 10 decibeles se percibe como la mitad de volumen.</p>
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
