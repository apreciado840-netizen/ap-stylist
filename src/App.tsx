import { MotionConfig } from 'framer-motion'
import { useAjustes, useTemaDeEscena } from './lib/ajustes'
import { useRuta } from './lib/ruta'
import { Ajustes } from './pantallas/Ajustes'
import { Closet } from './pantallas/Closet'
import { Inicio } from './pantallas/Inicio'

export function App() {
  const ruta = useRuta()
  const ajustes = useAjustes()
  useTemaDeEscena(ajustes?.escena)
  if (!ajustes) return null
  return (
    <MotionConfig reducedMotion="user">
      {ruta === 'closet' ? <Closet /> : ruta === 'ajustes' ? <Ajustes ajustes={ajustes} /> : <Inicio escena={ajustes.escena} />}
    </MotionConfig>
  )
}
