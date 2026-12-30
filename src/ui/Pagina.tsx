import type { ReactNode } from 'react'
import { irA } from '../lib/ruta'
import { BotonIcono } from './controles'
import { IconoVolver } from './iconos'

export function Pagina({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col bg-fondo">
      <header className="flex shrink-0 items-center gap-1 bg-cielo pt-[env(safe-area-inset-top)] pr-4 pl-1 text-sobre-cielo">
        <BotonIcono etiqueta="Volver al inicio" onClick={() => irA('inicio')}>
          <IconoVolver />
        </BotonIcono>
        <h1 className="py-3 text-2xl">{titulo}</h1>
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-[calc(env(safe-area-inset-bottom)+2rem)]">
        <div className="mx-auto max-w-2xl">{children}</div>
      </main>
    </div>
  )
}
