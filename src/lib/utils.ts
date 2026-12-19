import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Clases del efecto vidrio: fondo translúcido con desenfoque. */
export const glass = "bg-card/60 backdrop-blur-xl backdrop-saturate-150 border-border/80"
