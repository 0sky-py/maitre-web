import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

// Equipos dibujados con CSS. Todo se mide en cqw (el ancho del propio equipo), así conservan sus proporciones a cualquier tamaño.

export function Laptop({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("@container", className)}>
      <div className="mx-auto w-[83cqw] rounded-t-[2.2cqw] bg-[#050506] p-[1cqw] pb-[1.2cqw] shadow-[inset_0_0_0_0.16cqw_#5c5c61,inset_0_0_0_0.32cqw_#0b0b0c]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-t-[1.2cqw] rounded-b-[0.3cqw] bg-black">{children}</div>
      </div>
      <div className="relative h-[1.75cqw] rounded-b-[1.5cqw] bg-[linear-gradient(to_bottom,#85858b_0%,#4a4a4f_12%,#2a2a2d_55%,#101012_100%)]">
        <div className="absolute top-0 left-1/2 h-[0.6cqw] w-[13cqw] -translate-x-1/2 rounded-b-[0.7cqw] bg-[#1b1b1d]" />
      </div>
    </div>
  )
}

export function Telefono({ children, className, techo }: { children: ReactNode; className?: string; techo: { fondo: string; tinta: string } }) {
  return (
    <div className={cn("@container", className)}>
      <div className="relative rounded-[16.4cqw] bg-[#060607] p-[3cqw] shadow-[inset_0_0_0_0.6cqw_#77777d,inset_0_0_0_1.2cqw_#1a1a1c]">
        <span className="absolute top-[38cqw] -left-[0.7cqw] h-[13cqw] w-[0.9cqw] rounded-l-full bg-[#4d4d52]" />
        <span className="absolute top-[54cqw] -left-[0.7cqw] h-[13cqw] w-[0.9cqw] rounded-l-full bg-[#4d4d52]" />
        <span className="absolute top-[46cqw] -right-[0.7cqw] h-[20cqw] w-[0.9cqw] rounded-r-full bg-[#4d4d52]" />
        <div className="relative aspect-[390/844] overflow-hidden rounded-[13.5cqw]" style={{ background: techo.fondo }}>
          <BarraEstado tinta={techo.tinta} />
          <div className="absolute inset-x-0 top-[6.4%] bottom-0 overflow-hidden">{children}</div>
          <span className="absolute top-[2.8cqw] left-1/2 h-[8.4cqw] w-[28cqw] -translate-x-1/2 rounded-full bg-black" />
        </div>
      </div>
    </div>
  )
}

/** Hora, señal, wifi y batería. */
export function BarraEstado({ tinta }: { tinta: string }) {
  return (
    <svg viewBox="0 0 390 54" className="absolute inset-x-0 top-0 w-full" fill={tinta} aria-hidden="true">
      <text x="48" y="35" fontSize="17" fontWeight="600" letterSpacing="-0.2">
        9:41
      </text>
      <g transform="translate(290 23)">
        <rect y="8" width="3" height="4" rx="1" />
        <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
        <rect x="10" y="3" width="3" height="9" rx="1" />
        <rect x="15" width="3" height="12" rx="1" />
      </g>
      <g transform="translate(314 23)" fill="none" stroke={tinta} strokeWidth="2" strokeLinecap="round">
        <path d="M1.5 4.5a9.5 9.5 0 0 1 13 0" />
        <path d="M4.2 7.3a5.6 5.6 0 0 1 7.6 0" />
        <circle cx="8" cy="10.2" r="1.3" fill={tinta} stroke="none" />
      </g>
      <g transform="translate(336 22.5)">
        <rect x=".5" y=".5" width="22" height="12" rx="3.5" fill="none" stroke={tinta} strokeOpacity=".45" />
        <rect x="2.5" y="2.5" width="18" height="8" rx="2" />
        <path d="M24.5 4.5v4c.9-.3 1.5-1.1 1.5-2s-.6-1.7-1.5-2z" fillOpacity=".45" />
      </g>
    </svg>
  )
}
