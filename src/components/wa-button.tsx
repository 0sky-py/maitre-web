import * as React from "react"
import { toast } from "sonner"
import type { VariantProps } from "class-variance-authority"

import { Button, buttonVariants } from "@/components/ui/button"
import { waHref } from "@/lib/whatsapp"

type Props = React.ComponentProps<"a"> &
  VariantProps<typeof buttonVariants> & {
    message?: string
    /** Se llama antes de abrir WhatsApp; si devuelve false, no se abre. */
    check?: () => boolean
  }

/** Botón que abre WhatsApp con un mensaje. Si falta el número, avisa en vez de abrir. */
export function WaButton({ message, check, variant, size, className, children, ...props }: Props) {
  const href = waHref(message)
  return (
    <Button asChild variant={variant} size={size} className={className}>
      <a
        href={href ?? "#contacto"}
        target={href ? "_blank" : undefined}
        rel={href ? "noopener" : undefined}
        onClick={(e) => {
          if (check && !check()) {
            e.preventDefault()
            return
          }
          if (!href) {
            e.preventDefault()
            toast("Falta el número de WhatsApp", {
              description: "Agréguelo en config.js para activar los botones de contacto.",
            })
          }
        }}
        {...props}
      >
        {children}
      </a>
    </Button>
  )
}
