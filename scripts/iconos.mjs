// Genera los íconos de la PWA a partir del trazo del monograma.
import { readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const { trazo, grosor } = JSON.parse(readFileSync('src/ui/monograma.json', 'utf8'))

/** `escala`: porcentaje del lienzo que ocupa el alto del monograma. */
function svg(escala) {
  const k = (512 * escala) / 120
  const x = 256 - 55 * k
  const y = 256 - 60 * k
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="luz" cx="0.1" cy="0.3" r="0.95">
      <stop offset="0" stop-color="#262a33"/><stop offset="0.55" stop-color="#090a0d"/><stop offset="1" stop-color="#000"/>
    </radialGradient>
    <linearGradient id="metal" gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="84" y2="110">
      <stop offset="0" stop-color="#fff"/><stop offset="0.45" stop-color="#d8d3c8"/><stop offset="1" stop-color="#77736b"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#luz)"/>
  <path transform="translate(${x} ${y}) scale(${k})" d="${trazo}" fill="none" stroke="url(#metal)" stroke-width="${grosor}" stroke-miterlimit="8"/>
</svg>`
}

const normal = svg(0.6)
const seguro = svg(0.46) // zona segura de los íconos "maskable"
writeFileSync('public/favicon.svg', normal)
const png = (s, lado, archivo) =>
  sharp(Buffer.from(s), { density: 300 }).resize(lado, lado).flatten({ background: '#000' }).png().toFile(`public/${archivo}`)
await Promise.all([
  png(normal, 180, 'apple-touch-icon.png'),
  png(normal, 192, 'icono-192.png'),
  png(normal, 512, 'icono-512.png'),
  png(seguro, 512, 'icono-maskable-512.png'),
])
