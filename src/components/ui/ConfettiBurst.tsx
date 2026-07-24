import { motion } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface ConfettiBurstProps {
  count?: number
}

const COLORS = ['var(--accent)', '#f5c518', '#e0245e', '#17bf63', '#1da1f2']

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min)
}

function makeParticles(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = randomBetween(0, Math.PI * 2)
    const distance = randomBetween(60, 160)
    return {
      id: i,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      rotate: randomBetween(-180, 180),
      color: COLORS[i % COLORS.length],
      size: randomBetween(6, 10),
      delay: randomBetween(0, 0.1),
    }
  })
}

// Explosão de confete comemorativa — dispara uma vez ao montar (ex: sucesso
// de formulário). Some sob prefers-reduced-motion.
export function ConfettiBurst({ count = 24 }: ConfettiBurstProps) {
  const reducedMotion = useReducedMotion()
  if (reducedMotion) return null

  const particles = makeParticles(count)

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
    >
      {particles.map(p => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
          animate={{ x: p.x, y: p.y, opacity: 0, rotate: p.rotate, scale: 0.4 }}
          transition={{ duration: 0.9, delay: p.delay, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'absolute',
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: 2,
          }}
        />
      ))}
    </div>
  )
}
