import * as React from "react"

import { cn } from "@/lib/utils"

/** Aspecto común de los campos: texto, listas y áreas de texto. */
export const CAMPO =
  "border-input placeholder:text-muted-foreground/80 bg-background w-full min-w-0 rounded-xl border px-4 text-[17px] transition-[color,box-shadow,border-color] outline-none disabled:pointer-events-none disabled:opacity-50 focus-visible:border-foreground focus-visible:ring-foreground/12 focus-visible:ring-[3px] aria-invalid:border-destructive aria-invalid:ring-destructive/20"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return <input type={type} data-slot="input" className={cn(CAMPO, "h-12", className)} {...props} />
}

export { Input }
