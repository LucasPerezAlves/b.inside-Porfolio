export function computeMarqueeSpeed(
  scrollDeltaPerFrame: number,
  baseSpeed: number,
  maxSpeed: number,
): number {
  const boosted = baseSpeed + Math.abs(scrollDeltaPerFrame) * 0.6
  return Math.min(boosted, maxSpeed)
}
