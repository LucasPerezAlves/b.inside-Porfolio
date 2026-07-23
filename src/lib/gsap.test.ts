import { describe, it, expect, vi } from 'vitest'

vi.mock('gsap', () => ({
  gsap: { registerPlugin: vi.fn() },
}))
vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: {},
}))

describe('ensureGsapPlugins', () => {
  it('registers ScrollTrigger exactly once across multiple calls', async () => {
    const { ensureGsapPlugins, gsap } = await import('./gsap')
    ensureGsapPlugins()
    ensureGsapPlugins()
    ensureGsapPlugins()
    expect(gsap.registerPlugin).toHaveBeenCalledTimes(1)
  })
})
