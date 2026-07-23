import { useEffect, useRef } from 'react'
import { usePointerFine } from '@/hooks/usePointerFine'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const isPointerFine = usePointerFine()
  const reducedMotion = useReducedMotion()
  const enabled = isPointerFine && !reducedMotion

  useEffect(() => {
    if (!enabled) return
    const ring = ringRef.current
    if (!ring) return

    let raf = 0
    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let targetX = x
    let targetY = y
    let scale = 1
    let targetScale = 1

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX
      targetY = e.clientY
    }

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const interactive = target.closest('a, button, [data-cursor-hover]')
      targetScale = interactive ? 1.5 : 1
    }

    const tick = () => {
      x += (targetX - x) * 0.18
      y += (targetY - y) * 0.18
      scale += (targetScale - scale) * 0.2
      ring.style.transform = `translate3d(${x - 16}px, ${y - 16}px, 0) scale(${scale})`
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseover', onOver)
    raf = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseover', onOver)
      cancelAnimationFrame(raf)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      ref={ringRef}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[100] w-8 h-8 rounded-full border border-accent/70 will-change-transform"
    />
  )
}
