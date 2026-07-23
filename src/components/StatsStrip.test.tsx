import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatsStrip } from './StatsStrip'

vi.mock('@/lib/gsap', () => ({
  ensureGsapPlugins: vi.fn(),
  gsap: { context: () => ({ revert: () => {} }) },
}))

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}))

describe('StatsStrip', () => {
  it('renders every stat label from profile.stats', () => {
    render(<StatsStrip />)
    expect(screen.getByText('Anos de experiência')).toBeInTheDocument()
    expect(screen.getByText('Projetos entregues')).toBeInTheDocument()
    expect(screen.getByText('Em tráfego gerenciado')).toBeInTheDocument()
    expect(screen.getByText('Crescimento médio de leads')).toBeInTheDocument()
  })

  it('renders the final numeric value immediately under reduced motion', () => {
    render(<StatsStrip />)
    expect(screen.getByText('20')).toBeInTheDocument()
  })
})
