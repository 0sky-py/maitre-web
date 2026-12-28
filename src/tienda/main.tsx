// Titanio y Silicio. Las de ropa están en src/ropa y usan el mismo motor.
import "@fontsource-variable/inter/opsz.css"
import "./tienda.css"

import { montar } from "./app"
import { useHayArma } from "./arma"
import { Inicio } from "./inicio"
import { Barra } from "./marco"
import { PaginaProducto } from "./producto"
import { Tarjeta } from "./tarjeta"

const tecnica = document.documentElement.dataset.plantilla === "silicio"

function BarraTienda() {
  const hayArma = useHayArma()
  return <Barra tecnica={tecnica && hayArma} />
}

montar({
  tecnica,
  ratio: 1,
  Barra: BarraTienda,
  Inicio: () => <Inicio tecnica={tecnica} />,
  Producto: () => <PaginaProducto tecnica={tecnica} />,
  Tarjeta: (x) => <Tarjeta {...x} tecnica={tecnica} />,
})
