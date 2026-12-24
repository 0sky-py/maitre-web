import * as React from "react"

import { cn } from "@/lib/utils"
import { CAMPO } from "./input"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={cn(CAMPO, "field-sizing-content flex min-h-24 py-3 leading-snug", className)} {...props} />
}

export { Textarea }
