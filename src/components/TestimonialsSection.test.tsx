import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TestimonialsSection } from './TestimonialsSection'

describe('TestimonialsSection', () => {
  it('renders the new section label and opening quote mark', () => {
    render(<TestimonialsSection />)
    expect(screen.getByText('05 — Depoimentos')).toBeInTheDocument()
    expect(screen.getByText('"')).toBeInTheDocument()
  })

  it('applies the grain-overlay texture to the dark section background', () => {
    const { container } = render(<TestimonialsSection />)
    expect(container.querySelector('section')?.className).toContain('grain-overlay')
  })
})
