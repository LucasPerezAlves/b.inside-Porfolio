import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { SplitReveal } from './SplitReveal'

vi.mock('@/lib/gsap', () => ({
  ensureGsapPlugins: vi.fn(),
  gsap: {
    fromTo: vi.fn(() => ({ kill: vi.fn() })),
    set: vi.fn(),
  },
}))

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => false,
}))

describe('SplitReveal', () => {
  it('renders one span per character and exposes the full text via aria-label', () => {
    const { container } = render(<SplitReveal text="b.inside" />)
    const chars = container.querySelectorAll('[data-char]')
    expect(chars).toHaveLength('b.inside'.length)
    expect(container.querySelector('[aria-label="b.inside"]')).toBeInTheDocument()
  })

  it('renders a non-breaking space for literal spaces', () => {
    const { container } = render(<SplitReveal text="a b" />)
    const chars = container.querySelectorAll('[data-char]')
    expect(chars[1].textContent).toBe(' ')
  })
})
