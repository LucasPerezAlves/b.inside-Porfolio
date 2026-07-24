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

  it('renders spaces outside the animated inline-block spans', () => {
    const { container } = render(<SplitReveal text="a b" />)
    const wrapper = container.querySelector('[aria-label="a b"]')
    const spaceSpan = wrapper?.children[1]
    expect(spaceSpan?.textContent).toBe(' ')
    expect(spaceSpan?.hasAttribute('data-char')).toBe(false)
    expect(container.querySelectorAll('[data-char]')).toHaveLength(2)
  })
})
