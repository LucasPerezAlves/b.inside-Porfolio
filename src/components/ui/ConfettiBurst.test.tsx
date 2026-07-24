import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { ConfettiBurst } from './ConfettiBurst'

vi.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: vi.fn() }))

import { useReducedMotion } from '@/hooks/useReducedMotion'

describe('ConfettiBurst', () => {
  it('renders nothing under reduced motion', () => {
    vi.mocked(useReducedMotion).mockReturnValue(true)
    const { container } = render(<ConfettiBurst count={12} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders the requested number of particles', () => {
    vi.mocked(useReducedMotion).mockReturnValue(false)
    const { container } = render(<ConfettiBurst count={12} />)
    expect(container.querySelectorAll('[aria-hidden] > span')).toHaveLength(12)
  })

  it('defaults to 24 particles when count is not given', () => {
    vi.mocked(useReducedMotion).mockReturnValue(false)
    const { container } = render(<ConfettiBurst />)
    expect(container.querySelectorAll('[aria-hidden] > span')).toHaveLength(24)
  })
})
