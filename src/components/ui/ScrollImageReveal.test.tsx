import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ScrollImageReveal } from './ScrollImageReveal'

vi.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: vi.fn() }))

import { useReducedMotion } from '@/hooks/useReducedMotion'

describe('ScrollImageReveal', () => {
  it('renders the image with the given src and alt', () => {
    vi.mocked(useReducedMotion).mockReturnValue(false)
    render(<ScrollImageReveal src="/photo.jpg" alt="Uma foto" />)
    const img = screen.getByAltText('Uma foto')
    expect(img).toHaveAttribute('src', '/photo.jpg')
  })

  it('still renders the image under reduced motion', () => {
    vi.mocked(useReducedMotion).mockReturnValue(true)
    render(<ScrollImageReveal src="/photo.jpg" alt="Uma foto" />)
    expect(screen.getByAltText('Uma foto')).toBeInTheDocument()
  })
})
