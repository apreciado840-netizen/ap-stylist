import { useLiveQuery } from 'dexie-react-hooks'
import { useLayoutEffect } from 'react'
import { guardarAjustes, leerAjustes } from '../db/db'
import type { Escena } from '../db/modelo'

/** `undefined` mientras se lee la base de datos. */
export const useAjustes = () => useLiveQuery(() => leerAjustes(), [])

export const alternarEscena = (actual: Escena) =>
  guardarAjustes({ escena: actual === 'dia' ? 'noche' : 'dia' })

/** Aplica los colores de la escena a todo el documento. */
export function useTemaDeEscena(escena: Escena | undefined) {
  useLayoutEffect(() => {
    if (!escena) return
    const raiz = document.documentElement
    raiz.dataset.escena = escena
    const cielo = getComputedStyle(raiz).getPropertyValue('--cielo').trim()
    raiz.style.background = cielo
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', cielo)
  }, [escena])
}
