import { useEffect, useRef } from 'react'
import { profile } from '@/data/portfolioData'
import { parseStatValue } from '@/lib/stats'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { ensureGsapPlugins, gsap } from '@/lib/gsap'
import { cn } from '@/lib/utils'

export function StatsStrip() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    ensureGsapPlugins()
    const section = sectionRef.current
    if (!section) return

    const ctx = gsap.context(() => {
      const counters = section.querySelectorAll<HTMLElement>('[data-stat-value]')
      counters.forEach(el => {
        const target = Number(el.dataset.statValue)
        const counter = { value: 0 }
        gsap.to(counter, {
          value: target,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = Math.round(counter.value).toString()
          },
        })
      })
    }, section)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section aria-label="Resultados em números" className="relative bg-background border-y border-border">
      <div ref={sectionRef} className="portfolio-container py-10 lg:py-14">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-8 gap-x-4">
          {profile.stats.map((stat, i) => {
            const parsed = parseStatValue(stat.value)
            return (
              <div
                key={stat.label}
                className={cn(
                  'flex flex-col items-center text-center gap-1.5 px-4',
                  i > 0 && 'lg:border-l lg:border-border',
                )}
              >
                <span className="font-serif text-display-sm text-foreground tabular-nums">
                  {parsed.prefix}
                  <span data-stat-value={parsed.value}>
                    {reducedMotion ? parsed.value : 0}
                  </span>
                  {parsed.suffix}
                </span>
                <span className="text-[11px] uppercase tracking-label text-muted-foreground">
                  {stat.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
