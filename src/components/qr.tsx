import { useMemo } from "react"
import qrcode from "qrcode-generator"

import { cn } from "@/lib/utils"

/** Código QR en SVG generado en el navegador. */
export function QR({ value, className, label }: { value: string; className?: string; label: string }) {
  const svg = useMemo(() => {
    const q = qrcode(0, "M")
    q.addData(value)
    q.make()
    return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })
  }, [value])
  return (
    <div
      role="img"
      aria-label={label}
      className={cn("[&_svg]:block [&_svg]:size-full", className)}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
