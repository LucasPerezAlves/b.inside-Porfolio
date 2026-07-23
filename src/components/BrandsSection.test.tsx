import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

describe('BrandsSection', () => {
  it('renders each brand name once under reduced motion (static wrap layout)', () => {
    vi.resetModules()
    vi.doMock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => true }))
    return import('./BrandsSection').then(({ BrandsSection: Reduced }) => {
      render(<Reduced />)
      expect(screen.getAllByText('Namook')).toHaveLength(1)
    })
  })

  it('renders each brand name twice under normal motion (looped marquee track)', () => {
    vi.resetModules()
    vi.doMock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => false }))
    return import('./BrandsSection').then(({ BrandsSection: Looped }) => {
      render(<Looped />)
      expect(screen.getAllByText('Namook')).toHaveLength(2)
    })
  })
})
