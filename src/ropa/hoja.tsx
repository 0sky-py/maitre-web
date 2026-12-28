import type { ReactNode } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

/** Ventana que sube desde abajo en el celular y sale al centro en computadora. `boton` es lo que la abre. */
export function Hoja({ titulo, boton, className, alAbrir, children }: { titulo: string; boton: ReactNode; /** Del botón. */ className?: string; alAbrir?: () => void; children: ReactNode }) {
  return (
    <Dialog.Root onOpenChange={(v) => v && alAbrir?.()}>
      <Dialog.Trigger className={className}>{boton}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-placa bg-fondo p-6 pb-[calc(28px+env(safe-area-inset-bottom))] duration-300 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom",
            "md:inset-x-auto md:top-1/2 md:bottom-auto md:left-1/2 md:w-[min(92vw,640px)] md:-translate-1/2 md:rounded-placa md:p-9 md:data-[state=closed]:fade-out-0 md:data-[state=closed]:slide-out-to-bottom-0 md:data-[state=open]:fade-in-0 md:data-[state=open]:slide-in-from-bottom-0"
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="t-titulo">{titulo}</Dialog.Title>
            <Dialog.Close aria-label="Cerrar" className="-mt-1.5 -mr-2 grid size-11 shrink-0 place-items-center rounded-boton hover:bg-texto/7">
              <X className="size-6" strokeWidth={1.5} />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
