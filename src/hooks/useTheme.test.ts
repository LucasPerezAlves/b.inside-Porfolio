import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { getSystemTheme, getStoredTheme, getInitialTheme, THEME_STORAGE_KEY } from './useTheme'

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

describe('useTheme pure helpers', () => {
  beforeEach(() => window.localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('getSystemTheme returns dark when the OS prefers dark', () => {
    mockMatchMedia(true)
    expect(getSystemTheme()).toBe('dark')
  })

  it('getSystemTheme returns light when the OS prefers light', () => {
    mockMatchMedia(false)
    expect(getSystemTheme()).toBe('light')
  })

  it('getStoredTheme returns null when nothing was saved', () => {
    expect(getStoredTheme()).toBeNull()
  })

  it('getStoredTheme returns the saved value', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light')
    expect(getStoredTheme()).toBe('light')
  })

  it('getStoredTheme ignores garbage values', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'not-a-theme')
    expect(getStoredTheme()).toBeNull()
  })

  it('getInitialTheme prefers the stored value over the system value', () => {
    mockMatchMedia(true) // system says dark
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light')
    expect(getInitialTheme()).toBe('light')
  })

  it('getInitialTheme falls back to system value when nothing is stored', () => {
    mockMatchMedia(false)
    expect(getInitialTheme()).toBe('light')
  })
})
