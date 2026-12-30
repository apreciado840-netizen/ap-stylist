import { useCallback, useState } from 'react'
import type { Escena } from '../db/modelo'
import { alternarEscena } from '../lib/ajustes'
import { BotonIcono } from '../ui/controles'
import { IconoLuna, IconoMenu, IconoSol } from '../ui/iconos'
import { Menu } from '../ui/Menu'
import { Monograma } from '../ui/Monograma'

export function Inicio({ escena }: { escena: Escena }) {
  const [menu, setMenu] = useState(false)
  const cerrar = useCallback(() => setMenu(false), [])
  return (
    <>
      <main inert={menu} className="cielo-inicio relative h-full">
        <h1 className="sr-only">AP Stylist</h1>
        <div className="absolute inset-x-1 top-[env(safe-area-inset-top)] z-10 flex justify-between text-sobre-cielo">
          <BotonIcono etiqueta={escena === 'dia' ? 'Cambiar a noche' : 'Cambiar a día'} onClick={() => void alternarEscena(escena)}>
            {escena === 'dia' ? <IconoLuna /> : <IconoSol />}
          </BotonIcono>
          <BotonIcono etiqueta="Abrir menú" onClick={() => setMenu(true)}>
            <IconoMenu />
          </BotonIcono>
        </div>
        {/* La silueta y la nube ocupan este lugar a partir de la fase 3. */}
        <div className="grid h-full place-items-center">
          <Monograma className="h-44 text-sobre-cielo" />
        </div>
      </main>
      <Menu abierto={menu} onCerrar={cerrar} />
    </>
  )
}
