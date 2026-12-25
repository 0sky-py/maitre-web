import "@/max/max.css"
import { Button } from "@/components/ui/button"
import { Cine, Sombra, type Toma } from "@/max/cine"

const tomas: Toma[] = [
  { de: 0, a: 0.3, titulo: "Max. Tu producto, como una película.", texto: "Baja despacio: cada cuadro avanza contigo.", lado: "centro", cuadro: 0.18 },
  { de: 0.4, a: 0.68, titulo: "Se abre frente a tus clientes.", texto: "Una página de lanzamiento muestra lo que una foto no puede: qué trae adentro y por qué vale lo que cuesta.", lado: "der", cuadro: 0.62 },
  {
    de: 0.83,
    a: 1.1,
    titulo: "Hecha para lo que más quieres vender.",
    texto: (
      <span className="pointer-events-auto mt-2 flex flex-wrap gap-3 max-md:justify-center">
        <Button asChild>
          <a href="demos/volcan.html">Ver Volcán X</a>
        </Button>
        <Button asChild variant="secondary">
          <a href="demos/cuarzo.html">Ver Cuarzo</a>
        </Button>
      </span>
    ),
    lado: "izq",
    abajo: true,
    cuadro: 1,
  },
]

/** El efecto del plan Max, probado aquí mismo con la película de Volcán X. */
export function Max() {
  return (
    <div className="dark max bg-black text-foreground">
      <Cine
        id="max"
        className="-scroll-mt-18"
        nombre="volcan"
        total={120}
        salto={2}
        largo={5.2}
        fondo="#000000"
        tomas={tomas}
        pelicula={[
          [0, 0.15],
          [0.36, 0.38],
          [0.68, 0.71],
          [0.88, 1],
          [1, 1],
        ]}
        pc={{
          zoom: [
            [0, 1.02],
            [0.36, 1.06],
            [0.46, 0.96],
            [0.7, 0.96],
            [0.9, 1.08],
          ],
          cubre: [
            [0.72, 0],
            [0.88, 1],
          ],
          x: [
            [0.34, 0],
            [0.44, -0.14],
            [0.68, -0.14],
            [0.84, 0.1],
          ],
          y: [
            [0, -0.1],
            [0.34, -0.1],
            [0.44, 0],
          ],
        }}
        cel={{
          zoom: [
            [0, 1.06],
            [0.36, 1.1],
            [0.48, 1.22],
            [0.7, 1.22],
            [0.88, 2.1],
          ],
          cubre: [
            [0.72, 0],
            [0.88, 1],
          ],
          despeja: [
            [0.34, 0.3],
            [0.46, 0.42],
            [0.7, 0.42],
            [0.78, 0],
          ],
          y: [
            [0, 0.08],
            [0.38, 0.08],
            [0.46, 0.13],
            [0.7, 0.13],
            [0.86, -0.06],
          ],
        }}
        encima={<Sombra desde={0.74} />}
      />
    </div>
  )
}
