import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { CustomCursor } from './CustomCursor'

vi.mock('@/hooks/usePointerFine', () => ({ usePointerFine: vi.fn() }))
vi.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: vi.fn() }))

import { usePointerFine } from '@/hooks/usePointerFine'
import { useReducedMotion } from '@/hooks/useReducedMotion'

describe('CustomCursor', () => {
  it('renders nothing on touch devices', () => {
    vi.mocked(usePointerFine).mockReturnValue(false)
    vi.mocked(useReducedMotion).mockReturnValue(false)
    const { container } = render(<CustomCursor />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing when reduced motion is preferred', () => {
    vi.mocked(usePointerFine).mockReturnValue(true)
    vi.mocked(useReducedMotion).mockReturnValue(true)
    const { container } = render(<CustomCursor />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders the cursor ring on pointer-fine, motion-enabled devices', () => {
    vi.mocked(usePointerFine).mockReturnValue(true)
    vi.mocked(useReducedMotion).mockReturnValue(false)
    const { container } = render(<CustomCursor />)
    expect(container.querySelector('[aria-hidden]')).toBeInTheDocument()
  })
})
