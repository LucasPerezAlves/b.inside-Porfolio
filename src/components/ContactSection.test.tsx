import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ContactSection } from './ContactSection'

vi.mock('@/lib/gsap', () => ({
  ensureGsapPlugins: vi.fn(),
  gsap: { fromTo: vi.fn(() => ({ kill: vi.fn() })), set: vi.fn() },
}))

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}))

describe('ContactSection', () => {
  it('renders the section label as 06 — Contato', () => {
    render(<ContactSection />)
    expect(screen.getByText('06 — Contato')).toBeInTheDocument()
  })

  it('still renders the whatsapp CTA', () => {
    render(<ContactSection />)
    expect(screen.getByText('Falar no WhatsApp').closest('a')).toHaveAttribute(
      'href',
      expect.stringContaining('wa.me'),
    )
  })
})
