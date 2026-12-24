import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/inter/opsz.css"
import "../index.css"
import { Cuenta } from "./cuenta"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Cuenta />
  </StrictMode>
)
