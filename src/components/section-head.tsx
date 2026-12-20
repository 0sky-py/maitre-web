import { cn } from "@/lib/utils"

export function SectionHead({ title, text, className, align = "center" }: { title: string; text?: string; className?: string; align?: "center" | "left" }) {
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-xl", className)}>
      <h2 className="font-serif text-3xl font-medium tracking-[-0.01em] text-balance md:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-lg text-pretty text-muted-foreground">{text}</p>}
    </div>
  )
}
