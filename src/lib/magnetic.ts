export interface Point {
  x: number
  y: number
}

export function computeMagneticOffset(
  pointer: Point,
  center: Point,
  radius: number,
  strength: number,
): Point {
  const dx = pointer.x - center.x
  const dy = pointer.y - center.y
  const distance = Math.hypot(dx, dy)
  if (radius <= 0 || distance > radius) return { x: 0, y: 0 }
  const pull = (1 - distance / radius) * strength
  return { x: dx * pull, y: dy * pull }
}
