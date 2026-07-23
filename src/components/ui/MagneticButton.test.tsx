import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MagneticButton } from './MagneticButton'

vi.mock('@/hooks/usePointerFine', () => ({
  usePointerFine: vi.fn(),
}))

import { usePointerFine } from '@/hooks/usePointerFine'

describe('MagneticButton', () => {
  it('renders children plainly (no wrapper motion) on touch devices', () => {
    vi.mocked(usePointerFine).mockReturnValue(false)
    render(<MagneticButton><button>Falar</button></MagneticButton>)
    expect(screen.getByText('Falar')).toBeInTheDocument()
  })

  it('renders children and handles mouse move without crashing on pointer-fine devices', () => {
    vi.mocked(usePointerFine).mockReturnValue(true)
    render(<MagneticButton><button>Falar</button></MagneticButton>)
    const wrapper = screen.getByText('Falar').parentElement as HTMLElement
    fireEvent.mouseMove(wrapper, { clientX: 10, clientY: 10 })
    fireEvent.mouseLeave(wrapper)
    expect(screen.getByText('Falar')).toBeInTheDocument()
  })
})
