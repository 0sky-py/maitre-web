import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/geist"
import "@fontsource-variable/bodoni-moda/opsz.css"
import "../index.css"
import { Cuenta } from "./cuenta"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Cuenta />
  </StrictMode>
)
