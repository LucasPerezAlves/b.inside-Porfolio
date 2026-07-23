import { useRef, useState, type ReactNode, type MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { computeMagneticOffset } from '@/lib/magnetic'
import { usePointerFine } from '@/hooks/usePointerFine'

interface MagneticButtonProps {
  children: ReactNode
  radius?: number
  strength?: number
  className?: string
}

export function MagneticButton({
  children,
  radius = 90,
  strength = 0.35,
  className,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const isPointerFine = usePointerFine()

  if (!isPointerFine) {
    return <div className={className}>{children}</div>
  }

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    setOffset(computeMagneticOffset({ x: e.clientX, y: e.clientY }, center, radius, strength))
  }

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 })

  return (
    <motion.div
      ref={ref}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 200, damping: 15, mass: 0.4 }}
    >
      {children}
    </motion.div>
  )
}
