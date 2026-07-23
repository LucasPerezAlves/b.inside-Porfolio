import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { computeMarqueeSpeed } from '@/lib/marquee'

const BRANDS = [
  'Conjuntos do Brasil',
  'Namook',
  'Arte Urbana SP',
  'Formalize Eventos',
  'KNN Idiomas',
  'Towers',
] as const

const BASE_SPEED = 0.35
const MAX_SPEED  = 2.4

export function BrandsSection() {
  const trackRef  = useRef<HTMLDivElement>(null)
  const pausedRef = useRef(false)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const track = trackRef.current
    if (!track) return

    let raf = 0
    let offset = 0
    let lastScrollY = window.scrollY
    let scrollDelta = 0

    const onScroll = () => {
      const current = window.scrollY
      scrollDelta = current - lastScrollY
      lastScrollY = current
    }

    const tick = () => {
      if (!pausedRef.current) {
        const speed = computeMarqueeSpeed(scrollDelta, BASE_SPEED, MAX_SPEED)
        offset -= speed
        const half = track.scrollWidth / 2
        if (half > 0 && Math.abs(offset) >= half) offset += half
        track.style.transform = `translate3d(${offset}px, 0, 0)`
      }
      scrollDelta *= 0.85
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    raf = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [reducedMotion])

  if (reducedMotion) {
    return (
      <section aria-label="Marcas atendidas" className="relative bg-background overflow-hidden border-y border-border">
        <div className="portfolio-container py-6 lg:py-8 flex flex-wrap justify-center gap-x-10 gap-y-3">
          {BRANDS.map(name => (
            <span key={name} className="text-xs uppercase tracking-label text-muted-foreground/60">
              {name}
            </span>
          ))}
        </div>
      </section>
    )
  }

  const loopedBrands = [...BRANDS, ...BRANDS]

  return (
    <section aria-label="Marcas atendidas" className="relative bg-background overflow-hidden border-y border-border">
      <div className="py-6 lg:py-8">
        <div
          ref={trackRef}
          className="flex items-center gap-16 w-max will-change-transform"
          onMouseEnter={() => { pausedRef.current = true }}
          onMouseLeave={() => { pausedRef.current = false }}
        >
          {loopedBrands.map((name, i) => (
            <span
              key={`${name}-${i}`}
              className="text-xs uppercase tracking-label text-muted-foreground/60 whitespace-nowrap"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
