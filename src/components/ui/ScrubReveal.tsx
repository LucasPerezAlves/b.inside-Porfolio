import { useEffect, useRef } from 'react'
import { ensureGsapPlugins, gsap } from '@/lib/gsap'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface ScrubRevealProps {
  text: string
  className?: string
}

// Reveal por caractere preso ao scroll (não dispara uma vez só ao entrar
// na tela): cada letra "acende" de opacidade 0.1 até 1 conforme o título
// atravessa a faixa start→end do viewport.
export function ScrubReveal({ text, className }: ScrubRevealProps) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const chars = container.querySelectorAll('[data-char]')

    if (reducedMotion) {
      gsap.set(chars, { opacity: 1 })
      return
    }

    ensureGsapPlugins()
    const tween = gsap.fromTo(
      chars,
      { opacity: 0.1 },
      {
        opacity: 1,
        stagger: 0.05,
        ease: 'none',
        scrollTrigger: { trigger: container, scrub: 1, start: 'top 100%', end: 'top 25%' },
      },
    )
    return () => {
      tween.kill()
    }
  }, [reducedMotion])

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
            style={{ display: 'inline-block', opacity: reducedMotion ? 1 : 0.1 }}
          >
            {char}
          </span>
        ),
      )}
    </span>
  )
}
