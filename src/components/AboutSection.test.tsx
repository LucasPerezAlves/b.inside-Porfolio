import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AboutSection } from './AboutSection'

vi.mock('@/lib/gsap', () => ({
  ensureGsapPlugins: vi.fn(),
  gsap: {
    context: () => ({ revert: () => {} }),
    set: vi.fn(),
    fromTo: vi.fn(() => ({ kill: vi.fn() })),
  },
  ScrollTrigger: { matchMedia: vi.fn(() => ({ add: vi.fn(), revert: vi.fn() })) },
}))

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}))

describe('AboutSection', () => {
  it('renders all four bio paragraphs', () => {
    render(<AboutSection />)
    expect(screen.getByText(/Tenho 20 anos e sou fundadora/)).toBeInTheDocument()
    expect(screen.getByText(/Acredito que uma marca forte/)).toBeInTheDocument()
    expect(screen.getByText(/apaixonada por contar histórias/)).toBeInTheDocument()
    expect(screen.getByText(/unir criatividade, estratégia e proximidade/)).toBeInTheDocument()
  })

  it('renders the sequential section label', () => {
    render(<AboutSection />)
    expect(screen.getByText('02 — Kailany Ribeiro')).toBeInTheDocument()
  })
})
