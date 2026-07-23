import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ThemeProvider } from './ThemeProvider'
import { useTheme } from '@/hooks/useTheme'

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

function Probe() {
  const { theme, toggle } = useTheme()
  return (
    <button onClick={toggle} data-testid="probe">{theme}</button>
  )
}

describe('ThemeProvider', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.classList.remove('dark')
  })
  afterEach(() => vi.restoreAllMocks())

  it('applies the dark class when the system prefers dark', () => {
    mockMatchMedia(true)
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(screen.getByTestId('probe')).toHaveTextContent('dark')
  })

  it('does not apply the dark class when the system prefers light', () => {
    mockMatchMedia(false)
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(screen.getByTestId('probe')).toHaveTextContent('light')
  })

  it('toggle() flips the theme and persists it to localStorage', () => {
    mockMatchMedia(false)
    render(<ThemeProvider><Probe /></ThemeProvider>)
    fireEvent.click(screen.getByTestId('probe'))
    expect(screen.getByTestId('probe')).toHaveTextContent('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(window.localStorage.getItem('binside-theme')).toBe('dark')
  })
})
