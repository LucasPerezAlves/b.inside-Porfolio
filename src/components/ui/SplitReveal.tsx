import { useEffect, useRef } from 'react'
import { ensureGsapPlugins, gsap } from '@/lib/gsap'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface SplitRevealProps {
  text: string
  delay?: number
  className?: string
}

export function SplitReveal({ text, delay = 0, className }: SplitRevealProps) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const chars = container.querySelectorAll('[data-char]')

    if (reducedMotion) {
      gsap.set(chars, { opacity: 1, y: 0 })
      return
    }

    ensureGsapPlugins()
    const tween = gsap.fromTo(
      chars,
      { opacity: 0, y: '0.5em' },
      { opacity: 1, y: '0em', duration: 0.6, ease: 'power3.out', stagger: 0.022, delay },
    )
    return () => {
      tween.kill()
    }
  }, [reducedMotion, delay])

  return (
    <span ref={containerRef} className={className} aria-label={text}>
      {text.split('').map((char, i) =>
        char === ' ' ? (
          // Espaço fica de fora do inline-block animado — dentro de um
          // inline-block, um espaço sozinho colapsa para largura zero.
          <span key={i} aria-hidden>{' '}</span>
        ) : (
          <span
            key={i}
            data-char
            aria-hidden
            style={{ display: 'inline-block', opacity: reducedMotion ? 1 : 0 }}
          >
            {char}
          </span>
        ),
      )}
    </span>
  )
}
