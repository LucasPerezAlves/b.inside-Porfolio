export interface TiltAngles {
  rotateX: number
  rotateY: number
}

export function computeTilt(
  pointer: { x: number; y: number },
  bounds: { width: number; height: number },
  maxTilt: number,
): TiltAngles {
  if (bounds.width <= 0 || bounds.height <= 0) return { rotateX: 0, rotateY: 0 }
  const px = pointer.x / bounds.width - 0.5
  const py = pointer.y / bounds.height - 0.5
  return {
    rotateX: -py * 2 * maxTilt || 0,
    rotateY: px * 2 * maxTilt || 0,
  }
}
