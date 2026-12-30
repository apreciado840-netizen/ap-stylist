import '@fontsource-variable/hanken-grotesk'
import '@fontsource/tenor-sans'
import './estilos.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'

// Pide al sistema que no borre los datos por falta de espacio.
void navigator.storage?.persist?.().catch(() => false)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
