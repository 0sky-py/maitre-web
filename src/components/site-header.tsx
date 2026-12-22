import { Menu } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn, glass } from "@/lib/utils"

const links = [
  { href: "#demos", label: "Demos" },
  { href: "#beneficios", label: "Beneficios" },
  { href: "#planes", label: "Planes" },
  { href: "#preguntas", label: "Preguntas" },
  { href: "armar/", label: "Armar mi página" },
]

export function Logo({ className, href = "#inicio" }: { className?: string; href?: string }) {
  return (
    <a href={href} className={cn("flex items-center gap-2 font-semibold tracking-tight", className)} aria-label="Maître, inicio">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <svg viewBox="0 0 32 32" className="size-5" aria-hidden="true">
          <path d="M5 22h22" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M7 21a9 9 0 0 1 18 0" fill="currentColor" />
          <circle cx="16" cy="10" r="1.8" fill="currentColor" />
        </svg>
      </span>
      <span className="font-serif text-lg font-medium uppercase tracking-[0.06em] sm:text-xl sm:tracking-[0.08em]">Maître</span>
    </a>
  )
}

export function SiteHeader() {
  return (
    <header className={cn("sticky top-0 z-40 border-b", glass)}>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Logo />
        <nav className="ml-8 hidden items-center gap-1 md:flex" aria-label="Secciones">
          {links.map((l) => (
            <Button key={l.href} variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-foreground">
              <a href={l.href}>{l.label}</a>
            </Button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="ghost" className="hidden md:inline-flex">
            <a href="cuenta/">Entrar</a>
          </Button>
          <Button asChild className="max-[359px]:hidden">
            <a href="#contacto">Solicitar propuesta</a>
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Abrir menú">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Maître</SheetTitle>
                <SheetDescription>Páginas web para restaurantes</SheetDescription>
              </SheetHeader>
              <nav className="grid gap-1 px-2" aria-label="Secciones">
                {[...links, { href: "cuenta/", label: "Entrar a mi cuenta" }].map((l) => (
                  <SheetClose asChild key={l.href}>
                    <a href={l.href} className="rounded-md px-3 py-3 text-base font-medium hover:bg-accent">
                      {l.label}
                    </a>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
