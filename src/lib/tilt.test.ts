import { describe, it, expect } from 'vitest'
import { computeTilt } from './tilt'

describe('computeTilt', () => {
  it('returns zero tilt when the pointer is at the exact center', () => {
    const tilt = computeTilt({ x: 100, y: 50 }, { width: 200, height: 100 }, 10)
    expect(tilt).toEqual({ rotateX: 0, rotateY: 0 })
  })

  it('tilts toward positive rotateY when the pointer is at the right edge', () => {
    const tilt = computeTilt({ x: 200, y: 50 }, { width: 200, height: 100 }, 10)
    expect(tilt.rotateY).toBeCloseTo(10)
    expect(tilt.rotateX).toBeCloseTo(0)
  })

  it('tilts toward negative rotateY when the pointer is at the left edge', () => {
    const tilt = computeTilt({ x: 0, y: 50 }, { width: 200, height: 100 }, 10)
    expect(tilt.rotateY).toBeCloseTo(-10)
  })

  it('tilts toward positive rotateX when the pointer is at the top edge', () => {
    const tilt = computeTilt({ x: 100, y: 0 }, { width: 200, height: 100 }, 10)
    expect(tilt.rotateX).toBeCloseTo(10)
    expect(tilt.rotateY).toBeCloseTo(0)
  })

  it('tilts toward negative rotateX when the pointer is at the bottom edge', () => {
    const tilt = computeTilt({ x: 100, y: 100 }, { width: 200, height: 100 }, 10)
    expect(tilt.rotateX).toBeCloseTo(-10)
  })

  it('returns zero tilt when bounds have no area', () => {
    const tilt = computeTilt({ x: 10, y: 10 }, { width: 0, height: 0 }, 10)
    expect(tilt).toEqual({ rotateX: 0, rotateY: 0 })
  })
})
