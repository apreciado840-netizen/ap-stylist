import { useSyncExternalStore } from 'react'

// Rutas con "#": GitHub Pages no sabe redirigir subrutas a index.html.
export type Ruta = 'inicio' | 'closet' | 'ajustes'

function actual(): Ruta {
  const r = location.hash.replace(/^#\/?/, '')
  return r === 'closet' || r === 'ajustes' ? r : 'inicio'
}
function suscribir(avisar: () => void) {
  addEventListener('hashchange', avisar)
  return () => removeEventListener('hashchange', avisar)
}

export const useRuta = () => useSyncExternalStore(suscribir, actual)
export const irA = (ruta: Ruta) => {
  location.hash = ruta === 'inicio' ? '/' : `/${ruta}`
}
