import type { ImgHTMLAttributes } from "react"

// Fotos de Unsplash recortadas a la medida exacta por su CDN, con varias resoluciones.
export const unsplash = (id: string, w: number, h: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=70`

interface PhotoProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "alt"> {
  id: string
  alt: string
  /** Ancho entre alto del recorte, por ejemplo 16 / 10. */
  ratio: number
  /** Anchos en píxeles que se ofrecen al navegador. */
  widths: number[]
  sizes: string
  priority?: boolean
}

export function Photo({ id, alt, ratio, widths, sizes, priority, ...rest }: PhotoProps) {
  const srcSet = widths.map((w) => `${unsplash(id, w, Math.round(w / ratio))} ${w}w`).join(", ")
  const mid = widths[Math.min(1, widths.length - 1)]
  return (
    <img
      src={unsplash(id, mid, Math.round(mid / ratio))}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      {...rest}
    />
  )
}
