import { useId } from "react"

import { MARCA } from "@/lib/marca"
import { cn } from "@/lib/utils"

/** El símbolo: un disco de vidrio negro con el reflejo de una luz. */
export function Disco({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 32 32" className={cn("size-6", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}l`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0.1" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.9" stopColor="#fff" stopOpacity="0.95" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <circle cx="16" cy="16" r="14.2" />
        </clipPath>
      </defs>
      <circle cx="16" cy="16" r="15" fill="#000" stroke="#8e8e93" strokeOpacity="0.7" strokeWidth="1.1" />
      <g clipPath={`url(#${id}c)`} fill={`url(#${id}l)`}>
        <path d="M-1 24 24-1h7L-1 31z" />
        <path d="M5 33 33 5v3L8 33z" opacity="0.7" />
      </g>
    </svg>
  )
}

export function Logo({ className, href = "#inicio" }: { className?: string; href?: string }) {
  return (
    <a href={href} className={cn("flex items-center gap-2 text-[19px] font-semibold tracking-[-0.025em]", className)} aria-label={`${MARCA}, inicio`}>
      <Disco />
      {MARCA}
    </a>
  )
}
