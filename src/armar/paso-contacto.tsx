import { Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Bloque, Campo, Interruptor } from "./campos"
import type { Dia, Sitio } from "./tipos"

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]

type Props = { sitio: Sitio; cambiar: (fn: (s: Sitio) => Sitio) => void }

export function PasoContacto({ sitio, cambiar }: Props) {
  const set = (cambios: Partial<Sitio>) => cambiar((s) => ({ ...s, ...cambios }))
  const dia = (i: number, d: Dia) => cambiar((s) => ({ ...s, horario: s.horario.map((x, k) => (k === i ? d : x)) }))
  const primero = sitio.horario.find((d) => !d.c)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <Bloque titulo="Contacto">
        <Campo etiqueta="WhatsApp del restaurante" ayuda="Aquí te llegan las reservas, los pedidos y las consultas. Si no es de Guatemala, escríbelo con el código de país.">
          {(id) => (
            <div className="flex">
              <span className="inline-flex items-center rounded-l-md border border-r-0 bg-muted px-3 text-sm text-muted-foreground">+502</span>
              <Input
                id={id}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                className="rounded-l-none"
                placeholder="5555 1234"
                value={sitio.whatsapp.length === 8 ? `${sitio.whatsapp.slice(0, 4)} ${sitio.whatsapp.slice(4)}` : sitio.whatsapp}
                onChange={(e) => set({ whatsapp: e.target.value.replace(/\D/g, "").slice(0, 15) })}
              />
            </div>
          )}
        </Campo>
        <Campo etiqueta="Dirección" ayuda="La zona y la ciudad bastan; los detalles van abajo.">
          {(id) => <Input id={id} value={sitio.direccion} maxLength={80} placeholder="Zona 10, Ciudad de Guatemala" autoComplete="street-address" onChange={(e) => set({ direccion: e.target.value })} />}
        </Campo>
        <Campo etiqueta="Cómo llegar o detalles" ayuda="Opcional.">
          {(id) => <Input id={id} value={sitio.referencia} maxLength={160} placeholder="Frente al parque, con parqueo propio" onChange={(e) => set({ referencia: e.target.value })} />}
        </Campo>
        <Campo etiqueta="Enlace de Google Maps" ayuda="Opcional. En Google Maps busca tu restaurante, toca Compartir y pega aquí el enlace.">
          {(id) => <Input id={id} type="url" inputMode="url" value={sitio.mapa} placeholder="https://maps.app.goo.gl/..." onChange={(e) => set({ mapa: e.target.value.trim() })} />}
        </Campo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo etiqueta="Instagram">
            {(id) => <Input id={id} value={sitio.instagram} maxLength={120} placeholder="@turestaurante" autoCapitalize="none" onChange={(e) => set({ instagram: e.target.value.trim() })} />}
          </Campo>
          <Campo etiqueta="Facebook">
            {(id) => <Input id={id} value={sitio.facebook} maxLength={160} placeholder="facebook.com/turestaurante" autoCapitalize="none" onChange={(e) => set({ facebook: e.target.value.trim() })} />}
          </Campo>
        </div>
      </Bloque>

      {sitio.plantilla === "chispa" && (
        <Bloque titulo="Pedidos">
          <Interruptor
            etiqueta="Entregas a domicilio"
            ayuda="Si lo apagas, los pedidos son solo para recoger."
            activo={sitio.domicilio !== false}
            onCambio={(v) => set({ domicilio: v })}
          />
          {sitio.domicilio !== false && (
            <Campo etiqueta="Costo del envío" ayuda="Escribe 0 si el envío es gratis.">
              {(id) => (
                <div className="flex max-w-48">
                  <span className="inline-flex items-center rounded-l-md border border-r-0 bg-muted px-3 text-sm text-muted-foreground">Q</span>
                  <Input
                    id={id}
                    inputMode="decimal"
                    className="rounded-l-none"
                    value={String(sitio.envio ?? 0)}
                    onChange={(e) => {
                      const n = parseFloat(e.target.value.replace(",", "."))
                      set({ envio: Number.isFinite(n) && n >= 0 ? Math.min(n, 1000) : 0 })
                    }}
                  />
                </div>
              )}
            </Campo>
          )}
        </Bloque>
      )}

      <Bloque titulo="Horario">
        <ul className="grid grid-cols-[minmax(0,1fr)] divide-y">
          {sitio.horario.map((d, i) => (
            <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-3 first:pt-0 last:pb-0 sm:grid-cols-[110px_auto_minmax(0,1fr)]">
              <span className="font-medium">{DIAS[i]}</span>
              <button
                type="button"
                role="switch"
                aria-checked={!d.c}
                aria-label={`${DIAS[i]}: ${d.c ? "cerrado" : "abierto"}`}
                onClick={() => dia(i, d.c ? { a: primero?.a ?? "09:00", z: primero?.z ?? "18:00" } : { c: true })}
                className={cn(
                  "h-9 min-w-24 rounded-full border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  d.c ? "bg-muted text-muted-foreground" : "border-primary/30 bg-primary/10 text-primary"
                )}
              >
                {d.c ? "Cerrado" : "Abierto"}
              </button>
              {!d.c && (
                <div className="col-span-2 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:col-span-1 sm:max-w-80">
                  <Input type="time" aria-label={`${DIAS[i]}, abre`} value={d.a ?? ""} step={900} className="hora min-w-0 px-2.5" onChange={(e) => dia(i, { ...d, a: e.target.value })} />
                  <span className="text-sm text-muted-foreground">a</span>
                  <Input type="time" aria-label={`${DIAS[i]}, cierra`} value={d.z ?? ""} step={900} className="hora min-w-0 px-2.5" onChange={(e) => dia(i, { ...d, z: e.target.value })} />
                </div>
              )}
            </li>
          ))}
        </ul>
        {primero && (
          <Button
            variant="outline"
            className="h-auto min-h-9 justify-self-start py-2 text-left whitespace-normal"
            onClick={() => cambiar((s) => ({ ...s, horario: s.horario.map(() => ({ a: primero.a, z: primero.z })) }))}
          >
            <Copy />
            Abrir todos los días de {primero.a} a {primero.z}
          </Button>
        )}
      </Bloque>
    </div>
  )
}
