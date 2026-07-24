import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface ScrollImageRevealProps {
  src: string
  alt: string
  className?: string
  imgClassName?: string
}

// Revela a imagem conforme ela entra na tela: bordas fecham em clip-path
// e a foto assenta de um leve zoom — preso ao scroll, não dispara uma vez só.
export function ScrollImageReveal({ src, alt, className, imgClassName }: ScrollImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'start start'],
  })

  const inset = useTransform(scrollYProgress, [0, 1], [16, 0])
  const clipPath = useTransform(inset, v => `inset(${v}%)`)
  const scale = useTransform(scrollYProgress, [0, 1], [1.15, 1])

  return (
    <div ref={ref} className={className}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        className={imgClassName}
        style={reducedMotion ? undefined : { clipPath, scale }}
      />
    </div>
  )
}
