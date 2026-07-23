import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PhotoGallery } from './gallery'

describe('PhotoGallery', () => {
  it('renders the sequential section label', () => {
    render(<PhotoGallery />)
    expect(screen.getByText('03 — Histórias')).toBeInTheDocument()
  })
})
