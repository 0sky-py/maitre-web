import { Check, Minus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { SectionHead } from "@/components/section-head"
import { WaButton } from "@/components/wa-button"
import { Photo } from "@/components/photo"
import { comparison, extras, plans } from "@/data"
import { cn, glass } from "@/lib/utils"

export function Pricing() {
  return (
    <section id="planes" className="px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          title="Planes y precios"
          text="Un pago de instalación y una mensualidad que cubre hosting, dominio, certificado de seguridad, soporte y los cambios de menú de su plan."
        />

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((p) => (
            <Card
              key={p.name}
              className={cn(
                "relative gap-5",
                glass,
                p.highlight && "border-primary/50 shadow-xl shadow-primary/10 ring-1 ring-primary/40",
                p.premium && "border-brass/30 bg-[oklch(0.17_0.02_15)] text-white ring-1 ring-brass/30 dark:bg-[oklch(0.12_0.012_15)]"
              )}
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-lg">{p.name}</CardTitle>
                  {p.badge && <Badge className={cn(p.premium && "bg-brass text-black")}>{p.badge}</Badge>}
                </div>
                <CardDescription className={cn(p.premium && "text-white/70")}>{p.desc}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold tracking-tight">{p.price}</p>
                <p className={cn("mt-1 text-sm text-muted-foreground", p.premium && "text-white/70")}>
                  de instalación, más <span className={cn("font-semibold text-foreground", p.premium && "text-white")}>{p.monthly} al mes</span>
                </p>
                {p.annual && <p className={cn("mt-1 text-sm text-muted-foreground", p.premium && "text-white/70")}>o {p.annual} al año, con 2 meses gratis</p>}
                <Separator className={cn("my-5", p.premium && "bg-white/15")} />
                <ul className="grid gap-2.5 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className={cn("mt-0.5 size-4 shrink-0 text-primary", p.premium && "text-brass")} />
                      {f}
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="mt-auto">
                <WaButton
                  className={cn("w-full", p.premium && "bg-brass text-black hover:bg-brass/90")}
                  variant={p.highlight || p.premium ? "default" : "outline"}
                  size="lg"
                  message={`Hola, me interesa el plan ${p.name} para mi restaurante.`}
                >
                  Elegir {p.name}
                </WaButton>
              </CardFooter>
            </Card>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-muted-foreground">Precios en quetzales.</p>

        <Card className={cn("mt-12 gap-0 overflow-hidden py-0", glass)}>
          <CardHeader className="border-b py-5">
            <CardTitle className="text-lg">Compare los planes</CardTitle>
            <CardDescription>Lo que incluye cada plan, punto por punto.</CardDescription>
          </CardHeader>
          <Table className="text-[13px] sm:text-sm">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[30%] pl-3 sm:w-[38%] sm:pl-6">Incluye</TableHead>
                {plans.map((p) => (
                  <TableHead key={p.name} className="px-1 text-center text-xs sm:px-2 sm:text-sm">{p.name}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {comparison.map((row) => (
                <TableRow key={row.feature}>
                  <TableCell className="pl-3 whitespace-normal sm:pl-6">{row.feature}</TableCell>
                  {row.values.map((v, i) => (
                    <TableCell key={i} className="px-1 text-center sm:px-2">
                      {v === true ? (
                        <Check className="mx-auto size-4 text-primary" aria-label="Incluido" />
                      ) : v === false ? (
                        <Minus className="mx-auto size-4 text-muted-foreground/50" aria-label="No incluido" />
                      ) : (
                        <span className="text-xs text-muted-foreground sm:text-sm">{v}</span>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {extras.map((e) => (
            <Card key={e.name} className={cn("gap-3 py-5", glass)}>
              <div className="flex items-start gap-4 px-5">
                <Photo id={e.photo} alt={e.alt} ratio={1} widths={[64, 128, 192]} sizes="64px" className="size-16 shrink-0 rounded-lg bg-muted object-cover" />
                <div className="grid gap-1.5">
                  <CardTitle className="text-base">{e.name}</CardTitle>
                  <CardDescription>{e.detail}</CardDescription>
                </div>
              </div>
              <CardFooter className="mt-auto px-5">
                <WaButton variant="link" className="h-auto px-0" message={`Hola, quiero cotizar: ${e.name.toLowerCase()}.`}>
                  Cotizar extra
                </WaButton>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
