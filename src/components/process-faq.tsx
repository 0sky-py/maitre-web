import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SectionHead } from "@/components/section-head"
import { WaButton } from "@/components/wa-button"
import { faqs, steps } from "@/data"
import { cn, glass } from "@/lib/utils"

export function Process() {
  return (
    <section id="proceso" className="px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHead title="Cómo trabajamos" text="Tres pasos desde la primera conversación hasta tener su página en línea." />
        <div className="relative mt-12">
        <div aria-hidden="true" className="absolute top-11 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block" />
        <ol className="relative grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title}>
              <Card className={cn("h-full gap-0", glass)}>
                <CardHeader className="gap-3">
                  <span className="relative grid size-10 place-items-center rounded-full bg-primary font-semibold text-primary-foreground shadow-md shadow-primary/20">
                    {i + 1}
                  </span>
                  <CardTitle className="text-base">{s.title}</CardTitle>
                  <CardDescription className="text-[15px] leading-relaxed">{s.text}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ol>
        </div>
      </div>
    </section>
  )
}

export function Faq() {
  return (
    <section id="preguntas" className="px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <SectionHead align="left" title="Preguntas frecuentes" text="Lo que más nos preguntan los dueños de restaurantes antes de empezar." />
          <WaButton variant="outline" size="lg" className={cn("mt-6", glass)} message="Hola, tengo una pregunta sobre las páginas web para restaurantes.">
            Hacer otra pregunta
          </WaButton>
        </div>
        <Card className={cn("py-2", glass)}>
          <Accordion type="single" collapsible defaultValue="q0" className="px-6">
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={`q${i}`}>
                <AccordionTrigger className="text-base">{f.q}</AccordionTrigger>
                <AccordionContent className="text-[15px] leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Card>
      </div>
    </section>
  )
}
