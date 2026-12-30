import monograma from './monograma.json'

export function Monograma({ className }: { className?: string }) {
  return (
    <svg viewBox={monograma.viewBox} className={className} role="img" aria-label="AP" fill="none">
      <path d={monograma.trazo} stroke="currentColor" strokeWidth={monograma.grosor} strokeMiterlimit={8} />
    </svg>
  )
}
