import { describe, it, expect } from 'vitest'
import { computeMarqueeSpeed } from './marquee'

describe('computeMarqueeSpeed', () => {
  it('returns the base speed when there is no scroll delta', () => {
    expect(computeMarqueeSpeed(0, 0.35, 2.4)).toBeCloseTo(0.35)
  })

  it('increases speed proportionally to the scroll delta', () => {
    expect(computeMarqueeSpeed(2, 0.35, 2.4)).toBeCloseTo(0.35 + 2 * 0.6)
  })

  it('treats negative deltas (scrolling up) the same as positive ones', () => {
    expect(computeMarqueeSpeed(-2, 0.35, 2.4)).toBeCloseTo(computeMarqueeSpeed(2, 0.35, 2.4))
  })

  it('clamps at maxSpeed for large deltas', () => {
    expect(computeMarqueeSpeed(100, 0.35, 2.4)).toBe(2.4)
  })
})
