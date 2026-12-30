import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { irA, type Ruta } from '../lib/ruta'
import { BotonIcono } from './controles'
import { IconoCerrar } from './iconos'

const OPCIONES: { nombre: string; ruta: Ruta | null }[] = [
  { nombre: 'Agregar prenda', ruta: null }, // fase 2
  { nombre: 'Mi Clóset', ruta: 'closet' },
  { nombre: 'Ajustes', ruta: 'ajustes' },
]

function Panel({ onCerrar }: { onCerrar: () => void }) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null
    panel.current?.focus()
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    addEventListener('keydown', tecla)
    return () => {
      removeEventListener('keydown', tecla)
      previo?.focus?.()
    }
  }, [onCerrar])

  return (
    <div className="fixed inset-0 z-20">
      <motion.div className="absolute inset-0 bg-black/50" onClick={onCerrar} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col bg-superficie pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] outline-none"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'tween', duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <div className="flex justify-end p-1">
          <BotonIcono etiqueta="Cerrar menú" onClick={onCerrar}>
            <IconoCerrar />
          </BotonIcono>
        </div>
        <nav className="flex flex-col px-6 pt-4">
          {OPCIONES.map(({ nombre, ruta }) => (
            <button
              key={nombre}
              type="button"
              disabled={!ruta}
              onClick={() => {
                onCerrar()
                if (ruta) irA(ruta)
              }}
              className="py-4 text-left font-titulo text-2xl active:opacity-60 disabled:text-tenue"
            >
              {nombre}
              {!ruta && <span className="block font-sans text-sm">Disponible en la fase 2</span>}
            </button>
          ))}
        </nav>
      </motion.div>
    </div>
  )
}

export function Menu({ abierto, onCerrar }: { abierto: boolean; onCerrar: () => void }) {
  return <AnimatePresence>{abierto && <Panel onCerrar={onCerrar} />}</AnimatePresence>
}
