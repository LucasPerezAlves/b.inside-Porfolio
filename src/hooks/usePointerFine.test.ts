import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { usePointerFine } from './usePointerFine'

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

describe('usePointerFine', () => {
  afterEach(() => vi.restoreAllMocks())

  it('returns false on touch-only devices', () => {
    mockMatchMedia(false)
    const { result } = renderHook(() => usePointerFine())
    expect(result.current).toBe(false)
  })

  it('returns true on devices with a fine pointer and hover', () => {
    mockMatchMedia(true)
    const { result } = renderHook(() => usePointerFine())
    expect(result.current).toBe(true)
  })
})
