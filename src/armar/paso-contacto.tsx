import { Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Bloque, Campo, Interruptor, Lista, Precio } from "./campos"
import { CUOTAS, PAGOS, deRopa } from "./normalizar"
import { esTienda, palabras } from "./plantillas"
import type { Dia, Pago, Sitio } from "./tipos"

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]

type Props = { sitio: Sitio; cambiar: (fn: (s: Sitio) => Sitio) => void }

export function PasoContacto({ sitio, cambiar }: Props) {
  const set = (cambios: Partial<Sitio>) => cambiar((s) => ({ ...s, ...cambios }))
  const dia = (i: number, d: Dia) => cambiar((s) => ({ ...s, horario: s.horario.map((x, k) => (k === i ? d : x)) }))
  const primero = sitio.horario.find((d) => !d.c)
  const w = palabras(sitio)
  const tienda = esTienda(sitio)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <Bloque titulo="Contacto">
        <Campo etiqueta={`WhatsApp ${w.del}`} ayuda={`Aquí te llegan ${tienda ? "los pedidos" : "las reservas, los pedidos"} y las consultas. Si no es de Guatemala, escríbelo con el código de país.`}>
          {(id) => (
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[17px] text-muted-foreground">+502</span>
              <Input
                id={id}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                className="pl-[66px] tabular-nums"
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
          {(id) => <Input id={id} value={sitio.referencia} maxLength={160} placeholder={tienda ? "Centro comercial, segundo nivel" : "Frente al parque, con parqueo propio"} onChange={(e) => set({ referencia: e.target.value })} />}
        </Campo>
        <Campo etiqueta="Enlace de Google Maps" ayuda={`Opcional. En Google Maps busca tu ${w.negocio}, toca Compartir y pega aquí el enlace.`}>
          {(id) => <Input id={id} type="url" inputMode="url" value={sitio.mapa} placeholder="https://maps.app.goo.gl/..." onChange={(e) => set({ mapa: e.target.value.trim() })} />}
        </Campo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo etiqueta="Instagram">
            {(id) => <Input id={id} value={sitio.instagram} maxLength={120} placeholder={`@${w.dominio}`} autoCapitalize="none" onChange={(e) => set({ instagram: e.target.value.trim() })} />}
          </Campo>
          <Campo etiqueta="Facebook">
            {(id) => <Input id={id} value={sitio.facebook} maxLength={160} placeholder={`facebook.com/${w.dominio}`} autoCapitalize="none" onChange={(e) => set({ facebook: e.target.value.trim() })} />}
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
            <Campo etiqueta="Costo del envío" ayuda="Déjalo vacío si el envío es gratis.">
              {(id) => <Precio id={id} valor={sitio.envio} onCambio={(n) => set({ envio: Math.min(n, 1000) })} className="max-w-48" />}
            </Campo>
          )}
        </Bloque>
      )}

      {tienda && <Ventas sitio={sitio} set={set} />}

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
                  d.c ? "border-transparent bg-muted text-muted-foreground" : "border-transparent bg-jade/12 text-jade"
                )}
              >
                {d.c ? "Cerrado" : "Abierto"}
              </button>
              {!d.c && (
                <div className="col-span-2 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:col-span-1 sm:max-w-80">
                  <Input type="time" aria-label={`${DIAS[i]}, abre`} value={d.a ?? ""} step={900} className="hora h-11 min-w-0 px-2.5" onChange={(e) => dia(i, { ...d, a: e.target.value })} />
                  <span className="text-sm text-muted-foreground">a</span>
                  <Input type="time" aria-label={`${DIAS[i]}, cierra`} value={d.z ?? ""} step={900} className="hora h-11 min-w-0 px-2.5" onChange={(e) => dia(i, { ...d, z: e.target.value })} />
                </div>
              )}
            </li>
          ))}
        </ul>
        {primero && (
          <Button
            variant="secondary"
            className="h-auto min-h-10 justify-self-start py-2 text-left whitespace-normal"
            onClick={() => cambiar((s) => ({ ...s, horario: s.horario.map(() => ({ a: primero.a, z: primero.z })) }))}
          >
            <Copy />
            Abrir todos los días de {primero.a} a {primero.z}
          </Button>
        )}
        {deRopa(sitio) && (
          <div className="border-t pt-5">
            <Interruptor
              etiqueta="Pruebas con cita"
              ayuda={`Tus clientes eligen un día y una hora de tu horario, y la cita te llega por WhatsApp. Sale en cada prenda${sitio.plantilla === "seda" ? " y en la portada" : ""}.`}
              activo={!!sitio.citas}
              onCambio={(v) => set({ citas: v })}
            />
          </div>
        )}
      </Bloque>
    </div>
  )
}

const PAGO: Record<Pago, [string, string]> = {
  efectivo: ["Efectivo al recibir", "El cliente paga cuando tiene el pedido en la mano."],
  transferencia: ["Transferencia", "Le mandas tus datos por WhatsApp al confirmar."],
  tarjeta: ["Tarjeta", "Le mandas tu enlace de pago por WhatsApp."],
}

/** Cómo vende la tienda: con bolsa o como catálogo, entregas, pagos y cuotas. */
function Ventas({ sitio, set }: { sitio: Sitio; set: (c: Partial<Sitio>) => void }) {
  const pagos = sitio.pagos ?? []
  const bolsa = !sitio.catalogo
  return (
    <>
      <Bloque titulo="Cómo vendes">
        <Interruptor
          etiqueta="Bolsa de compras"
          ayuda="Tus clientes juntan varios productos y te mandan el pedido completo. Si la apagas, queda como catálogo: preguntan por cada producto."
          activo={bolsa}
          onCambio={(v) => set({ catalogo: !v, plan: v ? "Pedidos" : "Reservas" })}
        />
        <Campo etiqueta="Cuotas" ayuda="Muestra cuánto sale al mes junto al precio. Ponlo solo si tu banco te lo permite.">
          {(id) => (
            <Lista id={id} value={sitio.cuotas ?? 0} onChange={(e) => set({ cuotas: Number(e.target.value) })} className="max-w-64">
              {CUOTAS.map((n) => (
                <option key={n} value={n}>
                  {n ? `Hasta ${n} cuotas` : "No mostrar cuotas"}
                </option>
              ))}
            </Lista>
          )}
        </Campo>
      </Bloque>

      {bolsa && (
        <Bloque titulo="Entregas y pagos">
          <Interruptor etiqueta="Envíos" ayuda="El cliente escribe su dirección al hacer el pedido." activo={sitio.domicilio !== false} onCambio={(v) => set({ domicilio: v, ...(!v && sitio.recoger === false ? { recoger: true } : {}) })} />
          {sitio.domicilio !== false && (
            <div className="grid grid-cols-2 gap-4">
              <Campo etiqueta="Costo del envío" ayuda="Vacío: se lo confirmas por WhatsApp. 0: es gratis.">
                {(id) => <Precio id={id} cero vacio="" valor={sitio.envio} onCambio={(n, nada) => set({ envio: nada ? undefined : Math.min(n, 5000) })} />}
              </Campo>
              <Campo etiqueta="Gratis desde" ayuda="Vacío: siempre se cobra.">
                {(id) => <Precio id={id} vacio="" valor={sitio.envioGratis} onCambio={(n) => set({ envioGratis: n })} />}
              </Campo>
            </div>
          )}
          <Interruptor etiqueta="Recoger en la tienda" activo={sitio.recoger !== false} onCambio={(v) => set({ recoger: v, ...(!v && sitio.domicilio === false ? { domicilio: true } : {}) })} />
          <fieldset className="grid gap-1 border-t pt-5">
            <legend className="float-left mb-1 text-[15px] font-medium">Formas de pago</legend>
            {PAGOS.map((p) => (
              <label key={p} className="flex cursor-pointer items-start gap-3 py-2">
                <input
                  type="checkbox"
                  className="mt-0.5 size-5 accent-[var(--foreground)]"
                  checked={pagos.includes(p)}
                  disabled={pagos.length === 1 && pagos[0] === p}
                  onChange={(e) => set({ pagos: PAGOS.filter((x) => (x === p ? e.target.checked : pagos.includes(x))) })}
                />
                <span>
                  <span className="block text-[15px] font-medium">{PAGO[p][0]}</span>
                  <span className="block text-[14px] leading-snug text-muted-foreground">{PAGO[p][1]}</span>
                </span>
              </label>
            ))}
          </fieldset>
        </Bloque>
      )}
    </>
  )
}
