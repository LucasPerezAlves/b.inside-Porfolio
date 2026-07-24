import { useEffect, useRef } from 'react'
import { usePointerFine } from '@/hooks/usePointerFine'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { imgUrl } from '@/lib/utils'

// Sprite chase toy — port of oneko.js (MIT, © adryd, https://github.com/adryd325/oneko.js)
// Sprite sheet: public/oneko.gif (same license, redistributed unmodified)

type SpriteName = keyof typeof SPRITE_SETS
type SpriteFrame = readonly [number, number]

const SPRITE_SETS = {
  idle: [[-3, -3]],
  alert: [[-7, -3]],
  scratchSelf: [
    [-5, 0],
    [-6, 0],
    [-7, 0],
  ],
  scratchWallN: [
    [0, 0],
    [0, -1],
  ],
  scratchWallS: [
    [-7, -1],
    [-6, -2],
  ],
  scratchWallE: [
    [-2, -2],
    [-2, -3],
  ],
  scratchWallW: [
    [-4, 0],
    [-4, -1],
  ],
  tired: [[-3, -2]],
  sleeping: [
    [-2, 0],
    [-2, -1],
  ],
  N: [
    [-1, -2],
    [-1, -3],
  ],
  NE: [
    [0, -2],
    [0, -3],
  ],
  E: [
    [-3, 0],
    [-3, -1],
  ],
  SE: [
    [-5, -1],
    [-5, -2],
  ],
  S: [
    [-6, -3],
    [-7, -2],
  ],
  SW: [
    [-5, -3],
    [-6, -1],
  ],
  W: [
    [-4, -2],
    [-4, -3],
  ],
  NW: [
    [-1, 0],
    [-1, -1],
  ],
} as const satisfies Record<string, readonly SpriteFrame[]>

const NEKO_SPEED = 10
const FRAME_INTERVAL_MS = 100

export function OnekoCat() {
  const nekoRef = useRef<HTMLDivElement>(null)
  const isPointerFine = usePointerFine()
  const reducedMotion = useReducedMotion()
  const enabled = isPointerFine && !reducedMotion

  useEffect(() => {
    if (!enabled) return
    const neko = nekoRef.current
    if (!neko) return

    let nekoPosX = 32
    let nekoPosY = 32
    let mousePosX = 0
    let mousePosY = 0
    let frameCount = 0
    let idleTime = 0
    let idleAnimation: SpriteName | null = null
    let idleAnimationFrame = 0
    let lastFrameTimestamp: number | undefined
    let raf = 0

    const setSprite = (name: SpriteName, frame: number) => {
      const set = SPRITE_SETS[name] ?? SPRITE_SETS.idle
      const [sx, sy] = set[frame % set.length]
      neko.style.backgroundPosition = `${sx * 32}px ${sy * 32}px`
    }

    const resetIdleAnimation = () => {
      idleAnimation = null
      idleAnimationFrame = 0
    }

    const idle = () => {
      idleTime += 1

      if (idleTime > 10 && Math.floor(Math.random() * 200) === 0 && idleAnimation === null) {
        const available: SpriteName[] = ['sleeping', 'scratchSelf']
        if (nekoPosX < 32) available.push('scratchWallW')
        if (nekoPosY < 32) available.push('scratchWallN')
        if (nekoPosX > window.innerWidth - 32) available.push('scratchWallE')
        if (nekoPosY > window.innerHeight - 32) available.push('scratchWallS')
        idleAnimation = available[Math.floor(Math.random() * available.length)]
      }

      switch (idleAnimation) {
        case 'sleeping':
          if (idleAnimationFrame < 8) {
            setSprite('tired', 0)
            break
          }
          setSprite('sleeping', Math.floor(idleAnimationFrame / 4))
          if (idleAnimationFrame > 192) resetIdleAnimation()
          break
        case 'scratchWallN':
        case 'scratchWallS':
        case 'scratchWallE':
        case 'scratchWallW':
        case 'scratchSelf':
          setSprite(idleAnimation, idleAnimationFrame)
          if (idleAnimationFrame > 9) resetIdleAnimation()
          break
        default:
          setSprite('idle', 0)
          return
      }
      idleAnimationFrame += 1
    }

    const frame = () => {
      frameCount += 1
      const diffX = nekoPosX - mousePosX
      const diffY = nekoPosY - mousePosY
      const distance = Math.sqrt(diffX ** 2 + diffY ** 2)

      if (distance < NEKO_SPEED || distance < 48) {
        idle()
        return
      }

      idleAnimation = null
      idleAnimationFrame = 0

      if (idleTime > 1) {
        setSprite('alert', 0)
        idleTime = Math.min(idleTime, 7)
        idleTime -= 1
        return
      }

      let direction = ''
      direction += diffY / distance > 0.5 ? 'N' : ''
      direction += diffY / distance < -0.5 ? 'S' : ''
      direction += diffX / distance > 0.5 ? 'W' : ''
      direction += diffX / distance < -0.5 ? 'E' : ''
      setSprite(direction as SpriteName, frameCount)

      nekoPosX -= (diffX / distance) * NEKO_SPEED
      nekoPosY -= (diffY / distance) * NEKO_SPEED
      nekoPosX = Math.min(Math.max(16, nekoPosX), window.innerWidth - 16)
      nekoPosY = Math.min(Math.max(16, nekoPosY), window.innerHeight - 16)

      neko.style.left = `${nekoPosX - 16}px`
      neko.style.top = `${nekoPosY - 16}px`
    }

    const onMove = (e: MouseEvent) => {
      mousePosX = e.clientX
      mousePosY = e.clientY
    }

    const onAnimationFrame = (timestamp: number) => {
      if (lastFrameTimestamp === undefined) lastFrameTimestamp = timestamp
      if (timestamp - lastFrameTimestamp > FRAME_INTERVAL_MS) {
        lastFrameTimestamp = timestamp
        frame()
      }
      raf = requestAnimationFrame(onAnimationFrame)
    }

    neko.style.left = `${nekoPosX - 16}px`
    neko.style.top = `${nekoPosY - 16}px`

    window.addEventListener('mousemove', onMove)
    raf = requestAnimationFrame(onAnimationFrame)

    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      ref={nekoRef}
      aria-hidden
      className="pointer-events-none fixed z-[100] w-8 h-8"
      style={{
        imageRendering: 'pixelated',
        backgroundImage: `url(${imgUrl('/oneko.gif')})`,
      }}
    />
  )
}
