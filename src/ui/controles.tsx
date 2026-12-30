import { useId, type ReactNode } from 'react'

export function BotonIcono({ etiqueta, onClick, children }: { etiqueta: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={etiqueta} onClick={onClick} className="grid size-12 place-items-center rounded-full active:opacity-60">
      {children}
    </button>
  )
}

export function Boton({ onClick, disabled, principal, children }: { onClick: () => void; disabled?: boolean; principal?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`min-h-12 rounded-md px-5 font-medium active:opacity-70 disabled:opacity-50 ${
        principal ? 'bg-metal text-sobre-metal' : 'border border-linea bg-superficie text-tinta'
      }`}
    >
      {children}
    </button>
  )
}

export function Segmentos<T extends string>({ titulo, valor, opciones, onCambio }: {
  titulo: string
  valor: T
  opciones: readonly { valor: T; nombre: string }[]
  onCambio: (v: T) => void
}) {
  const nombre = useId()
  return (
    <fieldset>
      <legend className="mb-2">{titulo}</legend>
      <div className="flex rounded-md border border-linea bg-superficie p-1">
        {opciones.map((o) => (
          <label key={o.valor} className="flex-1 has-focus-visible:outline-2 has-focus-visible:outline-metal">
            <input type="radio" name={nombre} checked={o.valor === valor} onChange={() => onCambio(o.valor)} className="peer sr-only" />
            <span className="grid min-h-11 place-items-center rounded-sm px-2 text-center text-tenue peer-checked:bg-linea peer-checked:font-medium peer-checked:text-tinta">
              {o.nombre}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function Interruptor({ titulo, activo, onCambio }: { titulo: string; activo: boolean; onCambio: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={activo} onClick={() => onCambio(!activo)} className="flex min-h-12 w-full items-center justify-between gap-4 text-left">
      {titulo}
      <span className={`flex h-8 w-13 shrink-0 items-center rounded-full border p-0.5 transition-colors ${activo ? 'justify-end border-metal bg-metal' : 'border-tenue bg-superficie'}`}>
        <span className={`size-6 rounded-full ${activo ? 'bg-sobre-metal' : 'bg-tenue'}`} />
      </span>
    </button>
  )
}
