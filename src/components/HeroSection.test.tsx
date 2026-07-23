import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HeroSection } from './HeroSection'

vi.mock('@/lib/gsap', () => ({
  ensureGsapPlugins: vi.fn(),
  gsap: {
    fromTo: vi.fn(() => ({ kill: vi.fn() })),
    set: vi.fn(),
    context: () => ({ revert: () => {} }),
  },
  ScrollTrigger: { matchMedia: vi.fn(() => ({ add: vi.fn() })) },
}))

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}))

vi.mock('@/hooks/usePointerFine', () => ({
  usePointerFine: () => false,
}))

describe('HeroSection', () => {
  it('renders the whatsapp and email CTAs', () => {
    render(<HeroSection />)
    expect(screen.getByText('Iniciar um Projeto').closest('a')).toHaveAttribute(
      'href',
      expect.stringContaining('wa.me'),
    )
    expect(screen.getByText(/ed\.kailany@gmail\.com/)).toBeInTheDocument()
  })

  it('renders the film-still caption with the profile location', () => {
    render(<HeroSection />)
    // The plain location line ("Santa Catarina, Brasil") and the film-still
    // caption ("b.inside — Santa Catarina, Brasil") both render profile.location
    // intentionally (stylistic "film credit" duplication). Match the caption's
    // full text so this assertion targets only that element.
    expect(screen.getByText(/b\.inside — Santa Catarina, Brasil/)).toBeInTheDocument()
  })
})
