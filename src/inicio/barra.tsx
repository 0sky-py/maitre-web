import { useState } from "react"
import { Menu } from "lucide-react"

import { Logo } from "@/componentes/logo"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { MARCA } from "@/lib/marca"

const enlaces = [
  { href: "#plantillas", texto: "Plantillas" },
  { href: "#max", texto: "Max" },
  { href: "#detalle", texto: "Por dentro" },
  { href: "#pagos", texto: "Pagos" },
  { href: "#precios", texto: "Precios" },
  { href: "#preguntas", texto: "Preguntas" },
]

export function Barra() {
  const [abierto, setAbierto] = useState(false)
  return (
    <header className="dark sticky top-0 z-40 h-14 bg-black/85 text-foreground backdrop-blur-xl backdrop-saturate-150">
      <div className="contenido flex h-14 items-center gap-2">
        <Logo />
        <nav aria-label="Secciones" className="ml-auto hidden items-center gap-7 text-[14px] lg:flex">
          {enlaces.map((e) => (
            <a key={e.href} href={e.href} className="text-foreground/80 transition-colors hover:text-foreground">
              {e.texto}
            </a>
          ))}
          <a href="cuenta/" className="text-foreground/80 transition-colors hover:text-foreground">
            Entrar
          </a>
        </nav>
        <Button size="sm" asChild className="ml-auto max-[339px]:hidden lg:ml-5">
          <a href="armar/">Armar mi página</a>
        </Button>
        <Sheet open={abierto} onOpenChange={setAbierto}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="-mr-2 max-[339px]:ml-auto lg:hidden" aria-label="Abrir el menú">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="top" className="dark h-svh gap-0 border-0 bg-black px-7 pt-20 text-foreground">
            <SheetTitle className="sr-only">Menú</SheetTitle>
            <SheetDescription className="sr-only">Secciones de {MARCA}</SheetDescription>
            <nav aria-label="Menú" className="grid">
              {[...enlaces, { href: "armar/", texto: "Armar mi página" }, { href: "cuenta/", texto: "Entrar a mi cuenta" }].map((e) => (
                <a key={e.href} href={e.href} onClick={() => setAbierto(false)} className="py-2.5 text-[28px] font-semibold tracking-[-0.025em]">
                  {e.texto}
                </a>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
