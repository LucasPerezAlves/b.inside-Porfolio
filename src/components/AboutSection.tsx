import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { MapPin, ArrowDownRight } from 'lucide-react'
import { profile } from '@/data/portfolioData'
import { cn, imgUrl } from '@/lib/utils'
import { ScrubReveal } from '@/components/ui/ScrubReveal'
import { ScrollImageReveal } from '@/components/ui/ScrollImageReveal'
import { VideoShowreel } from '@/components/VideoShowreel'
import { ensureGsapPlugins, gsap, ScrollTrigger } from '@/lib/gsap'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const EASE = [0.22, 1, 0.36, 1] as const

const stagger = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.11, delayChildren: 0.04 } },
}

const fadeUp = {
  hidden:  { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0,  transition: { type: 'spring' as const, stiffness: 55, damping: 22 } },
}

const BIO_PARAGRAPHS = [
  'Tenho 20 anos e sou fundadora da B.Inside, uma agência especializada em marketing de conteúdo, gestão de redes sociais e cobertura de eventos.',
  'Acredito que uma marca forte vai muito além de posts bonitos: ela precisa transmitir propósito, criar conexão e gerar resultados. Foi com essa visão que construí a B.Inside, ajudando empresas e profissionais a fortalecerem sua presença digital por meio de estratégias criativas e conteúdo autêntico.',
  'Além do marketing, sou apaixonada por contar histórias. Seja através das redes sociais ou registrando momentos únicos em casamentos, festas de 15 anos e eventos, meu objetivo é transformar cada detalhe em uma experiência memorável.',
  'Hoje, dedico meu trabalho a unir criatividade, estratégia e proximidade, oferecendo um atendimento personalizado para que cada cliente tenha uma comunicação que realmente represente sua essência.',
]

export function AboutSection() {
  const photoColRef = useRef<HTMLDivElement>(null)
  const textColRef  = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const photoCol = photoColRef.current
    const textCol  = textColRef.current
    if (!photoCol || !textCol) return

    ensureGsapPlugins()
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      const pinTrigger = ScrollTrigger.create({
        trigger: textCol,
        start: 'top top+=96',
        end: 'bottom bottom',
        pin: photoCol,
        pinSpacing: false,
      })

      const paragraphs = textCol.querySelectorAll<HTMLElement>('[data-about-p]')
      const tweens = Array.from(paragraphs).map(p =>
        gsap.fromTo(
          p,
          { opacity: 0.25 },
          {
            opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: p, start: 'top 75%', end: 'top 40%', scrub: true },
          },
        ),
      )

      return () => {
        pinTrigger.kill()
        tweens.forEach(t => t.kill())
      }
    })

    return () => { mm.revert() }
  }, [reducedMotion])

  return (
    <section id="sobre" className="relative bg-background overflow-hidden">

      <div className="portfolio-container">
        <div className="h-px divider-fade" />
      </div>

      <div className="portfolio-container py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16 xl:gap-24 items-start">

          <motion.div
            ref={photoColRef}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, ease: EASE }}
            className="relative"
          >
            <div className={cn(
              'relative overflow-hidden rounded-2xl lg:rounded-3xl',
              'aspect-[3/4]',
              'w-full max-w-sm mx-auto lg:max-w-none',
              'bg-muted photo-shadow',
            )}>
              <ScrollImageReveal
                src={imgUrl('/images/testimonials/imagem kaii.jpg')}
                alt="Kailany Ribeiro — fundadora da b.inside"
                className="absolute inset-0"
                imgClassName="w-full h-full object-cover object-center"
              />
              <div className="absolute bottom-0 inset-x-0 h-2/5 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />

              <div className={cn(
                'absolute bottom-5 left-5',
                'inline-flex items-center gap-1.5',
                'px-3 py-1.5 rounded-full text-xs font-medium',
                'bg-background/90 backdrop-blur-sm border border-border/50',
                'text-foreground',
              )}>
                <MapPin size={11} strokeWidth={2} className="text-accent" />
                {profile.location}
              </div>
            </div>

            <div
              aria-hidden
              className="absolute -bottom-8 -right-8 w-40 h-40 rounded-full border border-accent/10 pointer-events-none hidden lg:block"
            />
            <div
              aria-hidden
              className="absolute -top-5 -left-5 w-20 h-20 rounded-full border border-accent/[0.06] pointer-events-none hidden lg:block"
            />
          </motion.div>

          <motion.div
            ref={textColRef}
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
          >
            <motion.span
              variants={fadeUp}
              className="block text-[11px] uppercase tracking-label font-medium text-muted-foreground"
            >
              02 — Kailany Ribeiro
            </motion.span>

            <h2 className={cn(
              'font-serif font-light tracking-editorial leading-[1.05]',
              'text-display-md',
              'text-foreground mt-3 mb-0',
            )}>
              <ScrubReveal text="Por trás" />
              <br />
              <ScrubReveal text="do" />{' '}
              <em className="italic text-accent">
                <ScrubReveal text="olhar" />
              </em>
            </h2>

            <motion.div variants={fadeUp} className="mt-5 mb-8">
              <span className={cn(
                'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full',
                'text-[11px] font-medium uppercase tracking-label',
                'bg-accent-subtle text-accent border border-accent/20',
              )}>
                Fundadora · b.inside
              </span>
            </motion.div>

            <div className="space-y-5">
              {BIO_PARAGRAPHS.map((paragraph, i) => (
                <motion.p
                  key={i}
                  data-about-p
                  variants={fadeUp}
                  className="text-[0.95rem] text-muted-foreground leading-[1.78]"
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>

            <motion.div variants={fadeUp} className="mt-9 flex items-center gap-5 flex-wrap">
              <a
                href="#contato"
                className="inline-flex items-center gap-2 text-sm font-medium text-foreground group"
              >
                <span className="underline underline-offset-4 decoration-accent/40 group-hover:decoration-accent transition-colors duration-200">
                  Vamos criar algo juntas?
                </span>
                <ArrowDownRight
                  size={16}
                  strokeWidth={1.75}
                  className="text-accent transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                />
              </a>

              <VideoShowreel />
            </motion.div>

          </motion.div>
        </div>
      </div>
    </section>
  )
}
