import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ServicesSection } from './ServicesSection'

vi.mock('@/lib/gsap', () => ({
  ensureGsapPlugins: vi.fn(),
  gsap: {
    context: () => ({ revert: () => {} }),
    set: vi.fn(),
    fromTo: vi.fn(() => ({ kill: vi.fn() })),
  },
}))

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}))

describe('ServicesSection', () => {
  it('renders every service name', () => {
    render(<ServicesSection />)
    expect(screen.getByText('Gestão de Redes Sociais')).toBeInTheDocument()
    expect(screen.getByText('Tráfego Pago')).toBeInTheDocument()
    expect(screen.getByText('Estratégia de Conteúdo')).toBeInTheDocument()
    expect(screen.getByText('Consultoria & Mentoria')).toBeInTheDocument()
    expect(screen.getByText('Lançamentos Digitais')).toBeInTheDocument()
  })

  it('does not apply the lg:sticky class to rows when reduced motion is preferred', () => {
    render(<ServicesSection />)
    const row = screen.getByText('Gestão de Redes Sociais').closest('li')
    expect(row?.className).not.toContain('lg:sticky')
  })

  it('renders the sequential section label', () => {
    render(<ServicesSection />)
    expect(screen.getByText('04 — Serviços')).toBeInTheDocument()
  })
})
