import { describe, it, expect } from 'vitest'
import { computeMagneticOffset } from './magnetic'

describe('computeMagneticOffset', () => {
  it('returns zero offset when the pointer is exactly at the center', () => {
    const offset = computeMagneticOffset({ x: 100, y: 100 }, { x: 100, y: 100 }, 80, 0.4)
    expect(offset).toEqual({ x: 0, y: 0 })
  })

  it('returns zero offset when the pointer is outside the radius', () => {
    const offset = computeMagneticOffset({ x: 300, y: 100 }, { x: 100, y: 100 }, 80, 0.4)
    expect(offset).toEqual({ x: 0, y: 0 })
  })

  it('pulls toward the pointer when inside the radius, scaled by strength', () => {
    const offset = computeMagneticOffset({ x: 140, y: 100 }, { x: 100, y: 100 }, 80, 0.5)
    // distance = 40, pull = (1 - 40/80) * 0.5 = 0.25, dx = 40 -> x = 10
    expect(offset.x).toBeCloseTo(10)
    expect(offset.y).toBeCloseTo(0)
  })

  it('returns zero offset when radius is zero or negative', () => {
    expect(computeMagneticOffset({ x: 105, y: 100 }, { x: 100, y: 100 }, 0, 0.5)).toEqual({ x: 0, y: 0 })
  })
})
