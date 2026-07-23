# Repaginação da Landing Page — "Editorial Cinemático" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the composition, typography, and motion of every section of the b.inside landing page under an "Editorial Cinemático" direction, reintroduce the theme toggle, and surface the previously-unused `profile.stats`, without changing existing copy/content.

**Architecture:** React 19 function components stay the pattern. Framer Motion keeps owning micro-interactions/hover/tap/`AnimatePresence`. A new thin GSAP + ScrollTrigger layer (`src/lib/gsap.ts`) owns scroll-position-driven effects (parallax, pin, scrub, count-up, scroll-reactive marquee). All new scroll-position or pointer-position math is extracted into pure, unit-tested functions in `src/lib/*.ts` so the logic is verifiable without a browser; the React components that consume them are covered by lightweight smoke tests (render + no crash + correct static output) with GSAP mocked out, since real scroll/pointer animation cannot be meaningfully asserted in jsdom — manual QA in a running browser covers the actual motion.

**Tech Stack:** Vite 8, React 19, TypeScript 6, Tailwind CSS v4, Framer Motion v12, GSAP + ScrollTrigger (new), Vitest + @testing-library/react + jsdom (new, test-only).

## Global Constraints

- Keep all existing content/copy from `src/data/portfolioData.ts` — do not invent stats, testimonials, services, or prices.
- Theme tokens for both light and dark already exist in `src/index.css` — do not redefine color values, only add new utility classes (clip-path, grain).
- `tsconfig.app.json` has `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, `erasableSyntaxOnly` — import types with `import type { ... }`, no unused imports, no TS enums.
- Any GSAP `ScrollTrigger` pin/scrub effect must be gated to `lg:` (≥1024px) via `ScrollTrigger.matchMedia()` — never scroll-jack on touch devices.
- Every new scroll/pointer-driven effect must check `useReducedMotion()` and fall back to a static or simple-fade presentation when `prefers-reduced-motion: reduce` is set.
- Custom cursor / magnetic button effects must check `usePointerFine()` (`(hover: hover) and (pointer: fine)`) and render inert on touch.
- `npm run lint` (oxlint) and `npm run build` (`tsc -b && vite build`) must pass after every task that touches `.ts`/`.tsx` files.
- Section numbering labels (`00 —`, `01 —`, etc.) must stay sequential after any reordering.

---

## File Structure

New files:
- `src/lib/gsap.ts` — GSAP + ScrollTrigger singleton setup.
- `src/lib/stats.ts` — pure parser for `profile.stats` display values.
- `src/lib/magnetic.ts` — pure magnetic-offset math.
- `src/lib/marquee.ts` — pure scroll-velocity-to-marquee-speed math.
- `src/hooks/useReducedMotion.ts` — `prefers-reduced-motion` hook.
- `src/hooks/usePointerFine.ts` — fine-pointer/hover-capable device hook.
- `src/components/ui/SplitReveal.tsx` — reusable char-split text reveal (GSAP).
- `src/components/ui/MagneticButton.tsx` — reusable magnetic-pull wrapper.
- `src/components/StatsStrip.tsx` — new numbers section.
- `src/components/CustomCursor.tsx` — desktop custom cursor ring.
- `src/test/setup.ts` — Vitest setup (jest-dom matchers, rAF/matchMedia stubs).

Modified files:
- `index.html` — anti-FOUC inline theme script, drop hardcoded `dark` class.
- `vite.config.ts` — add `test` config block.
- `package.json` — add `gsap`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `test` script.
- `src/hooks/useTheme.ts` — real system-detecting, persisted theme state.
- `src/components/ThemeProvider.tsx` — apply/persist theme instead of forcing dark.
- `src/components/Header.tsx` — render `<ThemeToggle />`.
- `src/index.css` — `clip-corner`, `clip-corner-sm`, `grain-overlay` utilities.
- `src/App.tsx` — mount `<StatsStrip />` and `<CustomCursor />`.
- `src/components/HeroSection.tsx` — parallax, split-reveal, clip-corner frame, film caption, magnetic CTA.
- `src/components/AboutSection.tsx` — sticky photo pin (lg+), per-paragraph scroll opacity.
- `src/components/ServicesSection.tsx` — scrub accent line, sticky-stacking rows (lg+).
- `src/components/BrandsSection.tsx` — rebuilt as scroll-velocity marquee band.
- `src/components/TestimonialsSection.tsx` — chrome/typography restyle.
- `src/components/ContactSection.tsx` — closing-spread restyle with `SplitReveal`.

---

### Task 1: Project setup — GSAP + Vitest tooling

**Files:**
- Modify: `package.json`
- Modify: `vite.config.ts`
- Create: `src/test/setup.ts`

**Interfaces:**
- Produces: `npm test` command (Vitest, run mode); `src/test/setup.ts` globally stubs `window.requestAnimationFrame`, `window.cancelAnimationFrame`, `window.IntersectionObserver`, and provides a default `window.matchMedia` (all later hook/component tests rely on being able to override `window.matchMedia` per-test; the `IntersectionObserver` stub prevents jsdom crashes in components like `PhotoGallery`'s video cards).

- [ ] **Step 1: Install dependencies**

```bash
npm install gsap
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

- [ ] **Step 2: Add the `test` script to `package.json`**

In `package.json`, inside `"scripts"` (after `"lint": "oxlint"`):

```json
    "lint": "oxlint",
    "test": "vitest run",
    "preview": "vite preview"
```

- [ ] **Step 3: Add the Vitest config block to `vite.config.ts`**

Replace the full contents of `vite.config.ts` with:

```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
```

- [ ] **Step 4: Create the Vitest setup file**

Create `src/test/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest'

window.requestAnimationFrame = () => 0
window.cancelAnimationFrame = () => {}

if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (!window.IntersectionObserver) {
  window.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver
}
```

- [ ] **Step 5: Verify the test runner works with an empty suite**

Run: `npm test`
Expected: `No test files found` (Vitest exits cleanly, config loaded without error) — this confirms the config/setup file are wired correctly before any real tests exist.

- [ ] **Step 6: Verify build and lint still pass**

Run: `npm run build && npm run lint`
Expected: both exit 0.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json vite.config.ts src/test/setup.ts
git commit -m "chore: add gsap and vitest test tooling"
```

---

### Task 2: `useReducedMotion` hook

**Files:**
- Create: `src/hooks/useReducedMotion.ts`
- Test: `src/hooks/useReducedMotion.test.ts`

**Interfaces:**
- Produces: `useReducedMotion(): boolean` — every animated component in later tasks imports this to gate motion.

- [ ] **Step 1: Write the failing test**

Create `src/hooks/useReducedMotion.test.ts`:

```ts
import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useReducedMotion } from './useReducedMotion'

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

describe('useReducedMotion', () => {
  afterEach(() => vi.restoreAllMocks())

  it('returns false when the system has no reduced-motion preference', () => {
    mockMatchMedia(false)
    const { result } = renderHook(() => useReducedMotion())
    expect(result.current).toBe(false)
  })

  it('returns true when the system prefers reduced motion', () => {
    mockMatchMedia(true)
    const { result } = renderHook(() => useReducedMotion())
    expect(result.current).toBe(true)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- useReducedMotion`
Expected: FAIL — `Cannot find module './useReducedMotion'`

- [ ] **Step 3: Write the implementation**

Create `src/hooks/useReducedMotion.ts`:

```ts
import { useEffect, useState } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function getInitial(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia(QUERY).matches
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(getInitial)

  useEffect(() => {
    const mql = window.matchMedia(QUERY)
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return reduced
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- useReducedMotion`
Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useReducedMotion.ts src/hooks/useReducedMotion.test.ts
git commit -m "feat: add useReducedMotion hook"
```

---

### Task 3: `usePointerFine` hook

**Files:**
- Create: `src/hooks/usePointerFine.ts`
- Test: `src/hooks/usePointerFine.test.ts`

**Interfaces:**
- Produces: `usePointerFine(): boolean` — gates `CustomCursor` and `MagneticButton` to devices with a real mouse.

- [ ] **Step 1: Write the failing test**

Create `src/hooks/usePointerFine.test.ts`:

```ts
import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { usePointerFine } from './usePointerFine'

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

describe('usePointerFine', () => {
  afterEach(() => vi.restoreAllMocks())

  it('returns false on touch-only devices', () => {
    mockMatchMedia(false)
    const { result } = renderHook(() => usePointerFine())
    expect(result.current).toBe(false)
  })

  it('returns true on devices with a fine pointer and hover', () => {
    mockMatchMedia(true)
    const { result } = renderHook(() => usePointerFine())
    expect(result.current).toBe(true)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- usePointerFine`
Expected: FAIL — `Cannot find module './usePointerFine'`

- [ ] **Step 3: Write the implementation**

Create `src/hooks/usePointerFine.ts`:

```ts
import { useEffect, useState } from 'react'

const QUERY = '(hover: hover) and (pointer: fine)'

function getInitial(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia(QUERY).matches
}

export function usePointerFine(): boolean {
  const [fine, setFine] = useState(getInitial)

  useEffect(() => {
    const mql = window.matchMedia(QUERY)
    const onChange = (e: MediaQueryListEvent) => setFine(e.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return fine
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- usePointerFine`
Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add src/hooks/usePointerFine.ts src/hooks/usePointerFine.test.ts
git commit -m "feat: add usePointerFine hook"
```

---

### Task 4: Rewrite `useTheme` — system detection + persistence

**Files:**
- Modify: `src/hooks/useTheme.ts` (full rewrite, currently 16 lines)
- Test: `src/hooks/useTheme.test.ts`

**Interfaces:**
- Produces: `THEME_STORAGE_KEY: string`, `Theme = 'light' | 'dark'`, `getSystemTheme(): Theme`, `getStoredTheme(): Theme | null`, `getInitialTheme(): Theme`, `ThemeContext: React.Context<ThemeContextValue>`, `useTheme(): ThemeContextValue`. Task 5 (`ThemeProvider`) consumes `THEME_STORAGE_KEY`, `getInitialTheme`, `getStoredTheme`, and `ThemeContext`. Task 6 (`index.html` inline script) must use the literal string `"binside-theme"` matching `THEME_STORAGE_KEY`.

- [ ] **Step 1: Write the failing test**

Create `src/hooks/useTheme.test.ts`:

```ts
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { getSystemTheme, getStoredTheme, getInitialTheme, THEME_STORAGE_KEY } from './useTheme'

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

describe('useTheme pure helpers', () => {
  beforeEach(() => window.localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('getSystemTheme returns dark when the OS prefers dark', () => {
    mockMatchMedia(true)
    expect(getSystemTheme()).toBe('dark')
  })

  it('getSystemTheme returns light when the OS prefers light', () => {
    mockMatchMedia(false)
    expect(getSystemTheme()).toBe('light')
  })

  it('getStoredTheme returns null when nothing was saved', () => {
    expect(getStoredTheme()).toBeNull()
  })

  it('getStoredTheme returns the saved value', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light')
    expect(getStoredTheme()).toBe('light')
  })

  it('getStoredTheme ignores garbage values', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'not-a-theme')
    expect(getStoredTheme()).toBeNull()
  })

  it('getInitialTheme prefers the stored value over the system value', () => {
    mockMatchMedia(true) // system says dark
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light')
    expect(getInitialTheme()).toBe('light')
  })

  it('getInitialTheme falls back to system value when nothing is stored', () => {
    mockMatchMedia(false)
    expect(getInitialTheme()).toBe('light')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- useTheme`
Expected: FAIL — named exports don't exist yet.

- [ ] **Step 3: Write the implementation**

Replace the full contents of `src/hooks/useTheme.ts`:

```ts
import { createContext, useContext } from 'react'

export type Theme = 'light' | 'dark'

export interface ThemeContextValue {
  theme: Theme
  toggle: () => void
}

export const THEME_STORAGE_KEY = 'binside-theme'

export function getSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'dark'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function getStoredTheme(): Theme | null {
  if (typeof window === 'undefined') return null
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
  return stored === 'light' || stored === 'dark' ? stored : null
}

export function getInitialTheme(): Theme {
  return getStoredTheme() ?? getSystemTheme()
}

export const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  toggle: () => {},
})

export const useTheme = () => useContext(ThemeContext)
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- useTheme`
Expected: PASS (7 tests)

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useTheme.ts src/hooks/useTheme.test.ts
git commit -m "feat: detect system theme and persist user choice"
```

---

### Task 5: Rewrite `ThemeProvider`

**Files:**
- Modify: `src/components/ThemeProvider.tsx` (full rewrite, currently 17 lines)
- Test: `src/components/ThemeProvider.test.tsx`

**Interfaces:**
- Consumes: `THEME_STORAGE_KEY`, `getInitialTheme`, `getStoredTheme`, `ThemeContext`, `type Theme` from `@/hooks/useTheme` (Task 4).
- Produces: `<ThemeProvider>` — Task 6 wraps the app in it (already does, in `App.tsx`) and `ThemeToggle` (existing component) reads `useTheme()` from it.

- [ ] **Step 1: Write the failing test**

Create `src/components/ThemeProvider.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ThemeProvider } from './ThemeProvider'
import { useTheme } from '@/hooks/useTheme'

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

function Probe() {
  const { theme, toggle } = useTheme()
  return (
    <button onClick={toggle} data-testid="probe">{theme}</button>
  )
}

describe('ThemeProvider', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.classList.remove('dark')
  })
  afterEach(() => vi.restoreAllMocks())

  it('applies the dark class when the system prefers dark', () => {
    mockMatchMedia(true)
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(screen.getByTestId('probe')).toHaveTextContent('dark')
  })

  it('does not apply the dark class when the system prefers light', () => {
    mockMatchMedia(false)
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(screen.getByTestId('probe')).toHaveTextContent('light')
  })

  it('toggle() flips the theme and persists it to localStorage', () => {
    mockMatchMedia(false)
    render(<ThemeProvider><Probe /></ThemeProvider>)
    fireEvent.click(screen.getByTestId('probe'))
    expect(screen.getByTestId('probe')).toHaveTextContent('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(window.localStorage.getItem('binside-theme')).toBe('dark')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- ThemeProvider`
Expected: FAIL — current `ThemeProvider` always forces `dark` and ignores system/localStorage, so the "prefers light" test fails.

- [ ] **Step 3: Write the implementation**

Replace the full contents of `src/components/ThemeProvider.tsx`:

```tsx
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ThemeContext,
  THEME_STORAGE_KEY,
  getInitialTheme,
  getStoredTheme,
  type Theme,
} from '@/hooks/useTheme'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const hasUserOverrideRef = useRef(getStoredTheme() !== null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => {
      if (hasUserOverrideRef.current) return
      setTheme(e.matches ? 'dark' : 'light')
    }
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  const toggle = useCallback(() => {
    setTheme(prev => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark'
      window.localStorage.setItem(THEME_STORAGE_KEY, next)
      hasUserOverrideRef.current = true
      return next
    })
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- ThemeProvider`
Expected: PASS (3 tests)

- [ ] **Step 5: Commit**

```bash
git add src/components/ThemeProvider.tsx src/components/ThemeProvider.test.tsx
git commit -m "feat: ThemeProvider follows system theme and persists user toggle"
```

---

### Task 6: Anti-FOUC script + wire `ThemeToggle` into `Header`

**Files:**
- Modify: `index.html:2` (drop hardcoded `dark` class, add inline script)
- Modify: `src/components/Header.tsx:1-6` (import), `src/components/Header.tsx:172-196` (desktop actions), `src/components/Header.tsx:261-277` (mobile menu)

**Interfaces:**
- Consumes: existing `ThemeToggle` component (`src/components/ThemeToggle.tsx` — already implemented, unchanged) and `THEME_STORAGE_KEY = 'binside-theme'` (Task 4) — the literal string in the inline script below **must** match that constant.

- [ ] **Step 1: Update `index.html`**

Change line 2 from:

```html
<html lang="pt-BR" class="dark scroll-smooth">
```

to:

```html
<html lang="pt-BR" class="scroll-smooth">
```

Then add this script as the **first** child of `<head>`, before the `<meta charset>` line, so it runs before first paint:

```html
    <script>
      (function () {
        try {
          var stored = localStorage.getItem('binside-theme');
          var isDark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
          document.documentElement.classList.toggle('dark', isDark);
        } catch (e) {
          document.documentElement.classList.add('dark');
        }
      })();
    </script>
```

- [ ] **Step 2: Import `ThemeToggle` in `Header.tsx`**

In `src/components/Header.tsx`, add to the import block (after the `cn, imgUrl` import on line 5):

```ts
import { ThemeToggle } from '@/components/ThemeToggle'
```

- [ ] **Step 3: Render the toggle in the desktop actions row**

In `src/components/Header.tsx`, find the `{/* ── Ações à direita ── */}` div (currently starts at line 172):

```tsx
        {/* ── Ações à direita ── */}
        <div className="flex items-center gap-2.5">

          {/* CTA desktop */}
```

Add `<ThemeToggle className="hidden md:flex" />` right after the `<div className="flex items-center gap-2.5">` opening tag, before the `{/* CTA desktop */}` comment:

```tsx
        {/* ── Ações à direita ── */}
        <div className="flex items-center gap-2.5">

          <ThemeToggle className="hidden md:flex" />

          {/* CTA desktop */}
```

- [ ] **Step 4: Render the toggle in the mobile menu**

In `src/components/Header.tsx`, find the mobile menu's CTA block (currently lines 261–277):

```tsx
              <div className="pt-3 mt-2 border-t border-border">
                <a
                  href={whatsappUrl}
                  ...
                >
                  <MessageCircle size={13} strokeWidth={2} />
                  Falar Agora
                </a>
              </div>
```

Replace it with (adds the toggle alongside the CTA):

```tsx
              <div className="pt-3 mt-2 border-t border-border flex items-center justify-between gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'inline-flex items-center gap-2',
                    'text-xs font-medium px-5 py-2.5 rounded-full',
                    'bg-accent text-accent-foreground',
                    'hover:opacity-90 transition-opacity duration-200',
                  )}
                >
                  <MessageCircle size={13} strokeWidth={2} />
                  Falar Agora
                </a>

                <ThemeToggle />
              </div>
```

- [ ] **Step 5: Manual verification**

Run: `npm run dev`, open the printed local URL.
Expected:
- Theme toggle button (sun/moon) is visible next to the desktop CTA and inside the mobile menu.
- Clicking it flips light/dark instantly with no flash.
- Reload the page — the chosen theme persists.
- Open DevTools → Application → Local Storage — confirm key `binside-theme` holds `light` or `dark`.
- With no `binside-theme` key in localStorage (clear it manually) and the OS set to dark mode, reload — the site loads in dark mode with no flash of light mode first.

- [ ] **Step 6: Run lint and build**

Run: `npm run lint && npm run build`
Expected: both exit 0.

- [ ] **Step 7: Commit**

```bash
git add index.html src/components/Header.tsx
git commit -m "feat: reintroduce theme toggle in header and kill FOUC"
```

---

### Task 7: `src/lib/gsap.ts` — GSAP/ScrollTrigger singleton

**Files:**
- Create: `src/lib/gsap.ts`
- Test: `src/lib/gsap.test.ts`

**Interfaces:**
- Produces: `ensureGsapPlugins(): void`, re-exported `gsap` and `ScrollTrigger` — every later GSAP-consuming component (Tasks 9, 12, 13, 15, 17, 18, 20) imports these three names from `@/lib/gsap`.

- [ ] **Step 1: Write the failing test**

Create `src/lib/gsap.test.ts`:

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/lib/gsap.test.ts`
Expected: FAIL — `Cannot find module './gsap'`

- [ ] **Step 3: Write the implementation**

Create `src/lib/gsap.ts`:

```ts
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let registered = false

export function ensureGsapPlugins(): void {
  if (registered) return
  gsap.registerPlugin(ScrollTrigger)
  registered = true
}

export { gsap, ScrollTrigger }
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/lib/gsap.test.ts`
Expected: PASS (1 test)

- [ ] **Step 5: Commit**

```bash
git add src/lib/gsap.ts src/lib/gsap.test.ts
git commit -m "feat: add GSAP + ScrollTrigger singleton setup"
```

---

### Task 8: `src/lib/stats.ts` — parse `profile.stats` values

**Files:**
- Create: `src/lib/stats.ts`
- Test: `src/lib/stats.test.ts`

**Interfaces:**
- Produces: `interface ParsedStat { prefix: string; value: number; suffix: string }`, `parseStatValue(raw: string): ParsedStat` — Task 9 (`StatsStrip`) consumes this to split `'R$ 100k+'` into a count-up number plus static prefix/suffix.

- [ ] **Step 1: Write the failing test**

Create `src/lib/stats.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { parseStatValue } from './stats'

describe('parseStatValue', () => {
  it('parses a plain number with a trailing suffix', () => {
    expect(parseStatValue('3+')).toEqual({ prefix: '', value: 3, suffix: '+' })
  })

  it('parses a larger number', () => {
    expect(parseStatValue('20+')).toEqual({ prefix: '', value: 20, suffix: '+' })
  })

  it('parses a currency-prefixed value with a letter+symbol suffix', () => {
    expect(parseStatValue('R$ 100k+')).toEqual({ prefix: 'R$ ', value: 100, suffix: 'k+' })
  })

  it('parses a multiplication-sign suffix', () => {
    expect(parseStatValue('3×')).toEqual({ prefix: '', value: 3, suffix: '×' })
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/lib/stats.test.ts`
Expected: FAIL — `Cannot find module './stats'`

- [ ] **Step 3: Write the implementation**

Create `src/lib/stats.ts`:

```ts
export interface ParsedStat {
  prefix: string
  value: number
  suffix: string
}

const STAT_PATTERN = /^([^\d]*)(\d+)(.*)$/

export function parseStatValue(raw: string): ParsedStat {
  const match = STAT_PATTERN.exec(raw.trim())
  if (!match) {
    return { prefix: '', value: 0, suffix: raw }
  }
  const [, prefix, digits, suffix] = match
  return { prefix, value: Number(digits), suffix }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/lib/stats.test.ts`
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add src/lib/stats.ts src/lib/stats.test.ts
git commit -m "feat: add parseStatValue for the stats strip"
```

---

### Task 9: `StatsStrip` component + wire into `App.tsx`

**Files:**
- Create: `src/components/StatsStrip.tsx`
- Test: `src/components/StatsStrip.test.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `profile.stats` from `@/data/portfolioData`, `parseStatValue` (Task 8), `useReducedMotion` (Task 2), `ensureGsapPlugins`/`gsap` from `@/lib/gsap` (Task 7).
- Produces: `<StatsStrip />` — mounted once in `App.tsx` between `<HeroSection />` and `<AboutSection />`.

- [ ] **Step 1: Write the failing test**

Create `src/components/StatsStrip.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatsStrip } from './StatsStrip'

vi.mock('@/lib/gsap', () => ({
  ensureGsapPlugins: vi.fn(),
  gsap: { context: () => ({ revert: () => {} }) },
}))

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}))

describe('StatsStrip', () => {
  it('renders every stat label from profile.stats', () => {
    render(<StatsStrip />)
    expect(screen.getByText('Anos de experiência')).toBeInTheDocument()
    expect(screen.getByText('Projetos entregues')).toBeInTheDocument()
    expect(screen.getByText('Em tráfego gerenciado')).toBeInTheDocument()
    expect(screen.getByText('Crescimento médio de leads')).toBeInTheDocument()
  })

  it('renders the final numeric value immediately under reduced motion', () => {
    render(<StatsStrip />)
    expect(screen.getByText('20')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- StatsStrip`
Expected: FAIL — `Cannot find module './StatsStrip'`

- [ ] **Step 3: Write the implementation**

Create `src/components/StatsStrip.tsx`:

```tsx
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- StatsStrip`
Expected: PASS (2 tests)

- [ ] **Step 5: Wire `StatsStrip` into `App.tsx`**

In `src/App.tsx`, add the import (after the `HeroSection` import):

```ts
import { StatsStrip }           from '@/components/StatsStrip'
```

And render it between `<HeroSection />` and `<AboutSection />`:

```tsx
        <Header />
        <HeroSection />
        <StatsStrip />
        <AboutSection />
```

- [ ] **Step 6: Manual verification**

Run: `npm run dev`. Scroll to just below the hero — confirm the 4 stats appear and their numbers count up once as the strip enters the viewport (desktop). Emulate `prefers-reduced-motion: reduce` in DevTools, reload — confirm the numbers show their final value immediately with no count-up.

- [ ] **Step 7: Run lint and build**

Run: `npm run lint && npm run build`
Expected: both exit 0.

- [ ] **Step 8: Commit**

```bash
git add src/components/StatsStrip.tsx src/components/StatsStrip.test.tsx src/App.tsx
git commit -m "feat: add stats strip surfacing profile.stats below the hero"
```

---

### Task 10: `index.css` — clip-corner and grain utilities

**Files:**
- Modify: `src/index.css` (append to the existing `@layer utilities` block, currently ending at line 240)

**Interfaces:**
- Produces: CSS classes `.clip-corner`, `.clip-corner-sm`, `.grain-overlay` — consumed by Task 12 (`HeroSection`), Task 18 (`ServicesSection` highlight badge), Task 20 (`ContactSection`).

- [ ] **Step 1: Append the new utilities**

In `src/index.css`, inside the existing `@layer utilities { ... }` block, right before its closing `}` (currently line 240), add:

```css
  /* Cantos cortados — usado em CTAs primários, badges de destaque e molduras */
  .clip-corner {
    clip-path: polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 22px 100%, 0 calc(100% - 22px));
  }
  .clip-corner-sm {
    clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px));
  }

  /* Grain sutil — textura tipo filme, mais visível no dark mode */
  .grain-overlay {
    position: relative;
  }
  .grain-overlay::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0.035;
    z-index: 1;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  .dark .grain-overlay::after {
    opacity: 0.06;
  }
```

- [ ] **Step 2: Manual verification**

Run: `npm run dev`. These classes aren't consumed by any component yet, so there's nothing to see — just confirm the dev server doesn't error and Tailwind still compiles (check the terminal output for CSS errors).

- [ ] **Step 3: Run build**

Run: `npm run build`
Expected: exits 0, no CSS errors.

- [ ] **Step 4: Commit**

```bash
git add src/index.css
git commit -m "feat: add clip-corner and grain-overlay CSS utilities"
```

---

### Task 11: `src/lib/magnetic.ts` — magnetic-offset math

**Files:**
- Create: `src/lib/magnetic.ts`
- Test: `src/lib/magnetic.test.ts`

**Interfaces:**
- Produces: `interface Point { x: number; y: number }`, `computeMagneticOffset(pointer: Point, center: Point, radius: number, strength: number): Point` — Task 12 (`MagneticButton`) consumes this.

- [ ] **Step 1: Write the failing test**

Create `src/lib/magnetic.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { computeMagneticOffset } from './magnetic'

describe('computeMagneticOffset', () => {
  it('returns zero offset when the pointer is exactly at the center', () => {
    const offset = computeMagneticOffset({ x: 100, y: 100 }, { x: 100, y: 100 }, 80, 0.4)
    expect(offset).toEqual({ x: 0, y: 0 })
  })

  it('returns zero offset when the pointer is outside the radius', () => {
    const offset = computeMagneticOffset({ x: 300, y: 100 }, { x: 100, y: 100 }, 80, 0.4)
    expect(offset).toEqual({ x: 0, y: 0 })
  })

  it('pulls toward the pointer when inside the radius, scaled by strength', () => {
    const offset = computeMagneticOffset({ x: 140, y: 100 }, { x: 100, y: 100 }, 80, 0.5)
    // distance = 40, pull = (1 - 40/80) * 0.5 = 0.25, dx = 40 -> x = 10
    expect(offset.x).toBeCloseTo(10)
    expect(offset.y).toBeCloseTo(0)
  })

  it('returns zero offset when radius is zero or negative', () => {
    expect(computeMagneticOffset({ x: 105, y: 100 }, { x: 100, y: 100 }, 0, 0.5)).toEqual({ x: 0, y: 0 })
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/lib/magnetic.test.ts`
Expected: FAIL — `Cannot find module './magnetic'`

- [ ] **Step 3: Write the implementation**

Create `src/lib/magnetic.ts`:

```ts
export interface Point {
  x: number
  y: number
}

export function computeMagneticOffset(
  pointer: Point,
  center: Point,
  radius: number,
  strength: number,
): Point {
  const dx = pointer.x - center.x
  const dy = pointer.y - center.y
  const distance = Math.hypot(dx, dy)
  if (radius <= 0 || distance > radius) return { x: 0, y: 0 }
  const pull = (1 - distance / radius) * strength
  return { x: dx * pull, y: dy * pull }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/lib/magnetic.test.ts`
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add src/lib/magnetic.ts src/lib/magnetic.test.ts
git commit -m "feat: add computeMagneticOffset pure function"
```

---

### Task 12: `MagneticButton` component

**Files:**
- Create: `src/components/ui/MagneticButton.tsx`
- Test: `src/components/ui/MagneticButton.test.tsx`

**Interfaces:**
- Consumes: `computeMagneticOffset` (Task 11), `usePointerFine` (Task 3).
- Produces: `<MagneticButton radius?: number strength?: number className?: string>` wrapping `children: ReactNode` — Task 13 (`HeroSection`) wraps the primary CTA with it.

- [ ] **Step 1: Write the failing test**

Create `src/components/ui/MagneticButton.test.tsx`:

```tsx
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- MagneticButton`
Expected: FAIL — `Cannot find module './MagneticButton'`

- [ ] **Step 3: Write the implementation**

Create `src/components/ui/MagneticButton.tsx`:

```tsx
import { useRef, useState, type ReactNode, type MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { computeMagneticOffset } from '@/lib/magnetic'
import { usePointerFine } from '@/hooks/usePointerFine'

interface MagneticButtonProps {
  children: ReactNode
  radius?: number
  strength?: number
  className?: string
}

export function MagneticButton({
  children,
  radius = 90,
  strength = 0.35,
  className,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const isPointerFine = usePointerFine()

  if (!isPointerFine) {
    return <div className={className}>{children}</div>
  }

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    setOffset(computeMagneticOffset({ x: e.clientX, y: e.clientY }, center, radius, strength))
  }

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 })

  return (
    <motion.div
      ref={ref}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 200, damping: 15, mass: 0.4 }}
    >
      {children}
    </motion.div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- MagneticButton`
Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/MagneticButton.tsx src/components/ui/MagneticButton.test.tsx
git commit -m "feat: add MagneticButton wrapper"
```

---

### Task 13: `SplitReveal` component

**Files:**
- Create: `src/components/ui/SplitReveal.tsx`
- Test: `src/components/ui/SplitReveal.test.tsx`

**Interfaces:**
- Consumes: `ensureGsapPlugins`, `gsap` from `@/lib/gsap` (Task 7), `useReducedMotion` (Task 2).
- Produces: `<SplitReveal text: string delay?: number className?: string>` — Task 14 (`HeroSection`) and Task 20 (`ContactSection`) both use it for dramatic headline reveals.

- [ ] **Step 1: Write the failing test**

Create `src/components/ui/SplitReveal.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { SplitReveal } from './SplitReveal'

vi.mock('@/lib/gsap', () => ({
  ensureGsapPlugins: vi.fn(),
  gsap: {
    fromTo: vi.fn(() => ({ kill: vi.fn() })),
    set: vi.fn(),
  },
}))

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => false,
}))

describe('SplitReveal', () => {
  it('renders one span per character and exposes the full text via aria-label', () => {
    const { container } = render(<SplitReveal text="b.inside" />)
    const chars = container.querySelectorAll('[data-char]')
    expect(chars).toHaveLength('b.inside'.length)
    expect(container.querySelector('[aria-label="b.inside"]')).toBeInTheDocument()
  })

  it('renders a non-breaking space for literal spaces', () => {
    const { container } = render(<SplitReveal text="a b" />)
    const chars = container.querySelectorAll('[data-char]')
    expect(chars[1].textContent).toBe(' ')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- SplitReveal`
Expected: FAIL — `Cannot find module './SplitReveal'`

- [ ] **Step 3: Write the implementation**

Create `src/components/ui/SplitReveal.tsx`:

```tsx
import { useEffect, useRef } from 'react'
import { ensureGsapPlugins, gsap } from '@/lib/gsap'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface SplitRevealProps {
  text: string
  delay?: number
  className?: string
}

export function SplitReveal({ text, delay = 0, className }: SplitRevealProps) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const chars = container.querySelectorAll('[data-char]')

    if (reducedMotion) {
      gsap.set(chars, { opacity: 1, y: 0 })
      return
    }

    ensureGsapPlugins()
    const tween = gsap.fromTo(
      chars,
      { opacity: 0, y: '0.5em' },
      { opacity: 1, y: '0em', duration: 0.6, ease: 'power3.out', stagger: 0.022, delay },
    )
    return () => tween.kill()
  }, [reducedMotion, delay])

  return (
    <span ref={containerRef} className={className} aria-label={text}>
      {text.split('').map((char, i) => (
        <span
          key={i}
          data-char
          aria-hidden
          style={{ display: 'inline-block', opacity: reducedMotion ? 1 : 0 }}
        >
          {char === ' ' ? ' ' : char}
        </span>
      ))}
    </span>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- SplitReveal`
Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/SplitReveal.tsx src/components/ui/SplitReveal.test.tsx
git commit -m "feat: add SplitReveal char-by-char text animation"
```

---

### Task 14: Rebuild `HeroSection`

**Files:**
- Modify: `src/components/HeroSection.tsx` (full rewrite, currently 262 lines)
- Test: `src/components/HeroSection.test.tsx`

**Interfaces:**
- Consumes: `SplitReveal` (Task 13), `MagneticButton` (Task 12), `ensureGsapPlugins`/`gsap`/`ScrollTrigger` (Task 7), `useReducedMotion` (Task 2), `.clip-corner` (Task 10), unchanged `profile` data.

- [ ] **Step 1: Write the failing test**

Create `src/components/HeroSection.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HeroSection } from './HeroSection'

vi.mock('@/lib/gsap', () => ({
  ensureGsapPlugins: vi.fn(),
  gsap: {
    fromTo: vi.fn(() => ({ kill: vi.fn() })),
    set: vi.fn(),
    context: () => ({ revert: () => {} }),
  },
  ScrollTrigger: { matchMedia: vi.fn(() => ({ add: vi.fn() })) },
}))

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}))

vi.mock('@/hooks/usePointerFine', () => ({
  usePointerFine: () => false,
}))

describe('HeroSection', () => {
  it('renders the whatsapp and email CTAs', () => {
    render(<HeroSection />)
    expect(screen.getByText('Iniciar um Projeto').closest('a')).toHaveAttribute(
      'href',
      expect.stringContaining('wa.me'),
    )
    expect(screen.getByText(/ed\.kailany@gmail\.com/)).toBeInTheDocument()
  })

  it('renders the film-still caption with the profile location', () => {
    render(<HeroSection />)
    expect(screen.getByText(/Santa Catarina, Brasil/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- HeroSection`
Expected: FAIL — either module errors or missing caption text (current file has no film caption).

- [ ] **Step 3: Write the implementation**

Replace the full contents of `src/components/HeroSection.tsx`:

```tsx
import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Mail, MapPin } from 'lucide-react'
import { profile } from '@/data/portfolioData'
import { cn, imgUrl } from '@/lib/utils'
import { ensureGsapPlugins, gsap, ScrollTrigger } from '@/lib/gsap'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { SplitReveal } from '@/components/ui/SplitReveal'
import { MagneticButton } from '@/components/ui/MagneticButton'

const EASE = [0.22, 1, 0.36, 1] as const

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.15 },
  },
}

const fadeUp = {
  hidden:  { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 55, damping: 22 },
  },
}

const fadeIn = {
  hidden:  { opacity: 0, scale: 0.97 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.85, ease: EASE, delay: 0.3 },
  },
}

export function HeroSection() {
  const emailSocial    = profile.socials.find(s => s.platform === 'email')
  const whatsappSocial = profile.socials.find(s => s.platform === 'whatsapp')
  const email          = emailSocial?.handle ?? 'ed.kailany@gmail.com'

  const photoRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const photo = photoRef.current
    if (!photo) return

    ensureGsapPlugins()
    const mm = ScrollTrigger.matchMedia({
      '(min-width: 1024px)': () => {
        const tween = gsap.fromTo(
          photo,
          { y: -24 },
          {
            y: 24,
            ease: 'none',
            scrollTrigger: { trigger: photo, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
        return () => tween.kill()
      },
    })

    return () => mm.revert()
  }, [reducedMotion])

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden"
    >
      {/* ── Decoração de fundo ── */}
      <div aria-hidden className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -right-32 w-[50vw] h-[50vw] max-w-2xl max-h-2xl rounded-full blur-[120px] opacity-[0.12] dark:opacity-[0.06] bg-accent" />
        <div className="absolute -bottom-40 -left-20 w-[35vw] h-[35vw] max-w-xl max-h-xl rounded-full blur-[100px] opacity-[0.08] dark:opacity-[0.04] bg-accent" />
        <div
          className="absolute inset-0 dark:hidden"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.05) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      <div className="portfolio-container w-full pt-24 pb-16 lg:pt-28 lg:pb-20">
        <div className="grid lg:grid-cols-[1fr_420px] xl:grid-cols-[1fr_460px] gap-12 lg:gap-16 xl:gap-20 items-center">

          {/* ════════════════════════════════════════
              Lado Esquerdo — Conteúdo
          ════════════════════════════════════════ */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="flex flex-col items-start gap-6 lg:gap-7"
          >
            <motion.div variants={fadeUp}>
              <span className={cn(
                'inline-flex items-center gap-2',
                'px-4 py-1.5 rounded-full',
                'text-[11px] font-medium uppercase tracking-label',
                'bg-emerald-950/60 text-emerald-400',
                'border border-emerald-500/25',
                'shadow-[0_0_0_3px_rgba(16,185,129,0.06)]'
              )}>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {profile.availability}
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className={cn(
                'font-serif font-light tracking-editorial',
                'text-display-xl lg:text-display-2xl',
                'text-foreground leading-[1.05]',
                'max-w-[14ch]'
              )}
            >
              <SplitReveal text="b" />
              <em className="not-italic italic text-accent">
                <SplitReveal text=".inside" delay={0.08} />
              </em>
              <br />
              <span className="text-[0.82em] leading-[1.1]">
                Marketing de{' '}
                <span className="relative">
                  Conteúdo
                  <svg
                    aria-hidden
                    className="absolute left-0 -bottom-1.5 w-full"
                    height="6"
                    viewBox="0 0 200 6"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M0 3 Q25 0 50 3 Q75 6 100 3 Q125 0 150 3 Q175 6 200 3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="text-accent opacity-40"
                    />
                  </svg>
                </span>
              </span>
              <br />
              <span className="text-[0.65em] text-muted-foreground font-light tracking-[-0.01em]">
                &amp; Direção Visual
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="text-base lg:text-[1.05rem] leading-relaxed text-muted-foreground max-w-[52ch]"
            >
              {profile.tagline}
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="flex items-center gap-1.5 text-xs text-muted-foreground -mt-2"
            >
              <MapPin size={12} strokeWidth={1.75} className="text-accent" />
              {profile.location}
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <MagneticButton radius={90} strength={0.35}>
                <motion.a
                  href={whatsappSocial?.url ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileTap={{ scale: 0.97 }}
                  className={cn(
                    'inline-flex items-center gap-2.5',
                    'px-6 py-3 clip-corner',
                    'bg-accent text-accent-foreground',
                    'text-sm font-medium',
                    'shadow-[0_4px_20px_rgba(0,0,0,0.15)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.40)]',
                    'hover:opacity-90 hover:shadow-[0_6px_28px_rgba(0,0,0,0.20)] dark:hover:shadow-[0_6px_28px_rgba(0,0,0,0.50)]',
                    'transition-[opacity,box-shadow] duration-200',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                  )}
                >
                  Iniciar um Projeto
                  <ArrowRight size={15} strokeWidth={2} />
                </motion.a>
              </MagneticButton>

              <motion.a
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${email}`}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                className={cn(
                  'inline-flex items-center gap-2.5',
                  'px-5 py-3 rounded-xl',
                  'border border-border bg-transparent',
                  'text-sm font-mono text-muted-foreground',
                  'hover:border-accent/50 hover:text-foreground hover:bg-muted/60',
                  'transition-[color,border-color,background-color] duration-200',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  'min-w-[200px] justify-center',
                )}
              >
                <Mail size={13} strokeWidth={1.75} />
                {email}
              </motion.a>
            </motion.div>
          </motion.div>

          {/* ════════════════════════════════════════
              Lado Direito — Foto profissional
          ════════════════════════════════════════ */}
          <motion.div
            ref={photoRef}
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="relative self-center order-first lg:order-last"
          >
            <div
              aria-hidden
              className={cn(
                'absolute inset-0 clip-corner -z-10',
                'border border-accent/30',
                'translate-x-3.5 translate-y-3.5',
                'transition-[border-color] duration-300'
              )}
            />

            <div
              className={cn(
                'relative overflow-hidden clip-corner',
                'h-[72vw] max-h-80 lg:h-[520px] lg:max-h-none',
                'bg-muted border border-border',
                'photo-shadow',
                'transition-shadow duration-300'
              )}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-accent-subtle via-muted to-background" />

              <img
                src={imgUrl(profile.avatar)}
                alt={`Foto profissional de ${profile.fullName}`}
                className="absolute inset-0 w-full h-full object-cover object-[center_80%]"
                loading="eager"
                onError={e => (e.currentTarget.style.display = 'none')}
              />

              <div
                aria-hidden
                className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-background/60 to-transparent pointer-events-none"
              />

              {/* Legenda estilo still de filme */}
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between pointer-events-none">
                <span className="text-[10px] font-mono uppercase tracking-[0.08em] text-white/80">
                  b.inside — {profile.location}
                </span>
                <span className="text-[10px] font-mono text-white/60">
                  {new Date().getFullYear()}
                </span>
              </div>
            </div>
          </motion.div>

        </div>

        {/* Indicador de scroll */}
        <motion.div
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="hidden lg:flex justify-center mt-16"
        >
          <motion.span
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="w-px h-10 bg-gradient-to-b from-transparent via-border to-transparent"
          />
        </motion.div>
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- HeroSection`
Expected: PASS (2 tests)

- [ ] **Step 5: Manual verification**

Run: `npm run dev`. Confirm: "b.inside" reveals character-by-character on load; the photo has two cut corners (clip-corner); the film-still caption shows in the bottom of the photo; the primary CTA pulls slightly toward the cursor on desktop hover; on a mobile viewport (DevTools device toolbar) there's no parallax jank and the layout matches the previous stacked mobile layout.

- [ ] **Step 6: Run lint and build**

Run: `npm run lint && npm run build`
Expected: both exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/components/HeroSection.tsx src/components/HeroSection.test.tsx
git commit -m "feat: rebuild hero with split-text reveal, parallax and clip-corner frame"
```

---

### Task 15: `CustomCursor` component + wire into `App.tsx`

**Files:**
- Create: `src/components/CustomCursor.tsx`
- Test: `src/components/CustomCursor.test.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `usePointerFine` (Task 3), `useReducedMotion` (Task 2).
- Produces: `<CustomCursor />` — mounted once, top-level, in `App.tsx`.

- [ ] **Step 1: Write the failing test**

Create `src/components/CustomCursor.test.tsx`:

```tsx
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- CustomCursor`
Expected: FAIL — `Cannot find module './CustomCursor'`

- [ ] **Step 3: Write the implementation**

Create `src/components/CustomCursor.tsx`:

```tsx
import { useEffect, useRef } from 'react'
import { usePointerFine } from '@/hooks/usePointerFine'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const isPointerFine = usePointerFine()
  const reducedMotion = useReducedMotion()
  const enabled = isPointerFine && !reducedMotion

  useEffect(() => {
    if (!enabled) return
    const ring = ringRef.current
    if (!ring) return

    let raf = 0
    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let targetX = x
    let targetY = y

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX
      targetY = e.clientY
    }

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const interactive = target.closest('a, button, [data-cursor-hover]')
      ring.classList.toggle('scale-150', Boolean(interactive))
    }

    const tick = () => {
      x += (targetX - x) * 0.18
      y += (targetY - y) * 0.18
      ring.style.transform = `translate3d(${x - 16}px, ${y - 16}px, 0)`
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseover', onOver)
    raf = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseover', onOver)
      cancelAnimationFrame(raf)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      ref={ringRef}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[100] w-8 h-8 rounded-full border border-accent/70 transition-transform duration-150 ease-out will-change-transform"
    />
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- CustomCursor`
Expected: PASS (3 tests)

- [ ] **Step 5: Wire into `App.tsx`**

In `src/App.tsx`, add the import (with the others):

```ts
import { CustomCursor }         from '@/components/CustomCursor'
```

And render it as the first child inside the themed wrapper div:

```tsx
    <ThemeProvider>
      <div className="bg-background text-foreground">
        <CustomCursor />
        <Header />
```

- [ ] **Step 6: Manual verification**

Run: `npm run dev` on a desktop browser. Confirm a small ring follows the cursor and scales up over links/buttons. Emulate a touch device (DevTools device toolbar) — confirm the ring disappears and the native cursor is used. Emulate `prefers-reduced-motion: reduce` — confirm the ring disappears too.

- [ ] **Step 7: Run lint and build**

Run: `npm run lint && npm run build`
Expected: both exit 0.

- [ ] **Step 8: Commit**

```bash
git add src/components/CustomCursor.tsx src/components/CustomCursor.test.tsx src/App.tsx
git commit -m "feat: add desktop custom cursor"
```

---

### Task 16: Rebuild `AboutSection` — sticky photo pin + scroll-linked paragraphs

**Files:**
- Modify: `src/components/AboutSection.tsx` (full rewrite, currently 176 lines)
- Test: `src/components/AboutSection.test.tsx`

**Interfaces:**
- Consumes: `ensureGsapPlugins`/`gsap`/`ScrollTrigger` (Task 7), `useReducedMotion` (Task 2), existing `RevealLine` (unchanged), existing `VideoShowreel` (unchanged).

- [ ] **Step 1: Write the failing test**

Create `src/components/AboutSection.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AboutSection } from './AboutSection'

vi.mock('@/lib/gsap', () => ({
  ensureGsapPlugins: vi.fn(),
  gsap: { context: () => ({ revert: () => {} }) },
  ScrollTrigger: { matchMedia: vi.fn(() => ({ add: vi.fn(), revert: vi.fn() })) },
}))

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}))

describe('AboutSection', () => {
  it('renders all four bio paragraphs', () => {
    render(<AboutSection />)
    expect(screen.getByText(/Tenho 20 anos e sou fundadora/)).toBeInTheDocument()
    expect(screen.getByText(/Acredito que uma marca forte/)).toBeInTheDocument()
    expect(screen.getByText(/apaixonada por contar histórias/)).toBeInTheDocument()
    expect(screen.getByText(/unir criatividade, estratégia e proximidade/)).toBeInTheDocument()
  })

  it('renders the sequential section label', () => {
    render(<AboutSection />)
    expect(screen.getByText('02 — Kailany Ribeiro')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- AboutSection`
Expected: FAIL — module resolves but this establishes the baseline before the rewrite; run it against the current file first to confirm PASS, then proceed to Step 3's rewrite and re-run to confirm it still passes (this task doesn't change the paragraph text, only the surrounding structure/motion — so treat step 2 as a safety check, not a red step).

- [ ] **Step 3: Write the implementation**

Replace the full contents of `src/components/AboutSection.tsx`:

```tsx
import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { MapPin, ArrowDownRight } from 'lucide-react'
import { profile } from '@/data/portfolioData'
import { cn, imgUrl } from '@/lib/utils'
import { RevealLine } from '@/components/ui/reveal-text'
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
    const mm = ScrollTrigger.matchMedia({
      '(min-width: 1024px)': () => {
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
      },
    })

    return () => mm.revert()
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
              <img
                src={imgUrl('/images/testimonials/imagem kaii.jpg')}
                alt="Kailany Ribeiro — fundadora da b.inside"
                loading="lazy"
                className="w-full h-full object-cover object-center"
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
              <RevealLine delay={0.08}>Por trás</RevealLine>
              <RevealLine delay={0.18}>
                do <em className="italic text-accent">olhar</em>
              </RevealLine>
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- AboutSection`
Expected: PASS (2 tests)

- [ ] **Step 5: Manual verification**

Run: `npm run dev`. On a desktop-width viewport, scroll through the About section — confirm the photo stays pinned while the four paragraphs scroll past, and each paragraph brightens as it nears the top of the viewport. On a mobile-width viewport, confirm the layout is the original stacked layout with no pinning and no jank.

- [ ] **Step 6: Run lint and build**

Run: `npm run lint && npm run build`
Expected: both exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/components/AboutSection.tsx src/components/AboutSection.test.tsx
git commit -m "feat: pin About photo and scroll-link paragraph opacity on desktop"
```

---

### Task 17: `src/lib/marquee.ts` — scroll-velocity-to-speed math

**Files:**
- Create: `src/lib/marquee.ts`
- Test: `src/lib/marquee.test.ts`

**Interfaces:**
- Produces: `computeMarqueeSpeed(scrollDeltaPerFrame: number, baseSpeed: number, maxSpeed: number): number` — Task 18 (`BrandsSection`) consumes this.

- [ ] **Step 1: Write the failing test**

Create `src/lib/marquee.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { computeMarqueeSpeed } from './marquee'

describe('computeMarqueeSpeed', () => {
  it('returns the base speed when there is no scroll delta', () => {
    expect(computeMarqueeSpeed(0, 0.35, 2.4)).toBeCloseTo(0.35)
  })

  it('increases speed proportionally to the scroll delta', () => {
    expect(computeMarqueeSpeed(2, 0.35, 2.4)).toBeCloseTo(0.35 + 2 * 0.6)
  })

  it('treats negative deltas (scrolling up) the same as positive ones', () => {
    expect(computeMarqueeSpeed(-2, 0.35, 2.4)).toBeCloseTo(computeMarqueeSpeed(2, 0.35, 2.4))
  })

  it('clamps at maxSpeed for large deltas', () => {
    expect(computeMarqueeSpeed(100, 0.35, 2.4)).toBe(2.4)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/lib/marquee.test.ts`
Expected: FAIL — `Cannot find module './marquee'`

- [ ] **Step 3: Write the implementation**

Create `src/lib/marquee.ts`:

```ts
export function computeMarqueeSpeed(
  scrollDeltaPerFrame: number,
  baseSpeed: number,
  maxSpeed: number,
): number {
  const boosted = baseSpeed + Math.abs(scrollDeltaPerFrame) * 0.6
  return Math.min(boosted, maxSpeed)
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/lib/marquee.test.ts`
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add src/lib/marquee.ts src/lib/marquee.test.ts
git commit -m "feat: add computeMarqueeSpeed pure function"
```

---

### Task 18: Rebuild `BrandsSection` as a scroll-velocity marquee

**Files:**
- Modify: `src/components/BrandsSection.tsx` (full rewrite, currently 85 lines)
- Test: `src/components/BrandsSection.test.tsx`

**Interfaces:**
- Consumes: `computeMarqueeSpeed` (Task 17), `useReducedMotion` (Task 2).

- [ ] **Step 1: Write the failing test**

Create `src/components/BrandsSection.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrandsSection } from './BrandsSection'

describe('BrandsSection', () => {
  it('renders each brand name once under reduced motion (static wrap layout)', () => {
    vi.doMock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => true }))
    return import('./BrandsSection').then(({ BrandsSection: Reduced }) => {
      render(<Reduced />)
      expect(screen.getAllByText('Namook')).toHaveLength(1)
    })
  })

  it('renders each brand name twice under normal motion (looped marquee track)', () => {
    vi.doMock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => false }))
    return import('./BrandsSection').then(({ BrandsSection: Looped }) => {
      render(<Looped />)
      expect(screen.getAllByText('Namook')).toHaveLength(2)
    })
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- BrandsSection`
Expected: FAIL — current implementation renders brands in a static grid, not a reduced-motion-aware marquee, so the second assertion fails.

- [ ] **Step 3: Write the implementation**

Replace the full contents of `src/components/BrandsSection.tsx`:

```tsx
import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { computeMarqueeSpeed } from '@/lib/marquee'

const BRANDS = [
  'Conjuntos do Brasil',
  'Namook',
  'Arte Urbana SP',
  'Formalize Eventos',
  'KNN Idiomas',
  'Towers',
] as const

const BASE_SPEED = 0.35
const MAX_SPEED  = 2.4

export function BrandsSection() {
  const trackRef  = useRef<HTMLDivElement>(null)
  const pausedRef = useRef(false)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const track = trackRef.current
    if (!track) return

    let raf = 0
    let offset = 0
    let lastScrollY = window.scrollY
    let scrollDelta = 0

    const onScroll = () => {
      const current = window.scrollY
      scrollDelta = current - lastScrollY
      lastScrollY = current
    }

    const tick = () => {
      if (!pausedRef.current) {
        const speed = computeMarqueeSpeed(scrollDelta, BASE_SPEED, MAX_SPEED)
        offset -= speed
        const half = track.scrollWidth / 2
        if (half > 0 && Math.abs(offset) >= half) offset += half
        track.style.transform = `translate3d(${offset}px, 0, 0)`
      }
      scrollDelta *= 0.85
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    raf = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [reducedMotion])

  if (reducedMotion) {
    return (
      <section aria-label="Marcas atendidas" className="relative bg-background overflow-hidden border-y border-border">
        <div className="portfolio-container py-6 lg:py-8 flex flex-wrap justify-center gap-x-10 gap-y-3">
          {BRANDS.map(name => (
            <span key={name} className="text-xs uppercase tracking-label text-muted-foreground/60">
              {name}
            </span>
          ))}
        </div>
      </section>
    )
  }

  const loopedBrands = [...BRANDS, ...BRANDS]

  return (
    <section aria-label="Marcas atendidas" className="relative bg-background overflow-hidden border-y border-border">
      <div className="py-6 lg:py-8">
        <div
          ref={trackRef}
          className="flex items-center gap-16 w-max will-change-transform"
          onMouseEnter={() => { pausedRef.current = true }}
          onMouseLeave={() => { pausedRef.current = false }}
        >
          {loopedBrands.map((name, i) => (
            <span
              key={`${name}-${i}`}
              className="text-xs uppercase tracking-label text-muted-foreground/60 whitespace-nowrap"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- BrandsSection`
Expected: PASS (2 tests)

- [ ] **Step 5: Manual verification**

Run: `npm run dev`. Scroll past the Brands strip — confirm the marquee speeds up while you scroll and settles to a slow constant pace when you stop. Hover over it — confirm it pauses. Emulate `prefers-reduced-motion: reduce` — confirm it becomes a static, non-scrolling wrapped list.

- [ ] **Step 6: Run lint and build**

Run: `npm run lint && npm run build`
Expected: both exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/components/BrandsSection.tsx src/components/BrandsSection.test.tsx
git commit -m "feat: rebuild brands section as a scroll-velocity marquee"
```

---

### Task 19: Restyle `PhotoGallery` (Galeria) chrome

**Files:**
- Modify: `src/components/ui/gallery.tsx:152-207` (section header label + CTA button)
- Test: `src/components/ui/gallery.test.tsx`

**Interfaces:**
- No new consumers — pure chrome/typography/label pass. `ScatterCard` drag behavior and the lazy-loaded `FullGallery` modal stay functionally unchanged.

- [ ] **Step 1: Write the failing test**

Create `src/components/ui/gallery.test.tsx`:

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PhotoGallery } from './gallery'

describe('PhotoGallery', () => {
  it('renders the sequential section label', () => {
    render(<PhotoGallery />)
    expect(screen.getByText('03 — Histórias')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- gallery.test`
Expected: FAIL — current label is `✦ — Stories` (not `03 — Histórias`).

- [ ] **Step 3: Write the implementation**

In `src/components/ui/gallery.tsx`, replace the header block (currently lines 152–171):

```tsx
        {/* Cabeçalho */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mb-12 lg:mb-16"
        >
          <span className="text-[11px] uppercase tracking-label font-medium text-muted-foreground">
            ✦ — Stories
          </span>
          <h2 className={cn(
            'font-serif font-light text-foreground mt-2',
            'text-display-md tracking-editorial',
          )}>
            Nossas
            <br />
            <em className="italic text-accent">Histórias</em>
          </h2>
        </motion.div>
```

with:

```tsx
        {/* Cabeçalho */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mb-12 lg:mb-16"
        >
          <span className="text-[11px] uppercase tracking-label font-medium text-muted-foreground">
            03 — Histórias
          </span>
          <h2 className={cn(
            'font-serif font-light text-foreground mt-2',
            'text-display-md tracking-editorial',
          )}>
            Nossas
            <br />
            <em className="italic text-accent">Histórias</em>
          </h2>
        </motion.div>
```

Then, to keep the primary-CTA visual language consistent with the clipped-corner buttons introduced in the Hero (Task 14), replace the "Ver Todas as Histórias" button (currently lines 194–207):

```tsx
          <button
            onClick={() => setGalleryOpen(true)}
            className={cn(
              'inline-flex items-center gap-2.5 px-7 py-3 rounded-xl',
              'bg-foreground text-background text-sm font-medium',
              'hover:opacity-90 active:scale-[0.98] transition-all duration-200',
              'shadow-[0_4px_20px_rgba(0,0,0,0.12)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.40)]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            )}
          >
```

with:

```tsx
          <button
            onClick={() => setGalleryOpen(true)}
            className={cn(
              'inline-flex items-center gap-2.5 px-7 py-3 clip-corner',
              'bg-foreground text-background text-sm font-medium',
              'hover:opacity-90 active:scale-[0.98] transition-all duration-200',
              'shadow-[0_4px_20px_rgba(0,0,0,0.12)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.40)]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            )}
          >
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- gallery.test`
Expected: PASS (1 test)

- [ ] **Step 5: Manual verification**

Run: `npm run dev`. Confirm the Galeria section now shows "03 — Histórias" as its eyebrow label, the "Ver Todas as Histórias" button has cut corners matching the Hero CTA, drag-to-explore on the scatter cards still works, and clicking the button still opens the full-screen `FullGallery` modal.

- [ ] **Step 6: Run lint and build**

Run: `npm run lint && npm run build`
Expected: both exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/components/ui/gallery.tsx src/components/ui/gallery.test.tsx
git commit -m "style: restyle gallery header label and CTA to match editorial system"
```

---

### Task 20: Enhance `ServicesSection` — scrub accent line, sequential label, sticky-stacking rows

**Files:**
- Modify: `src/components/ServicesSection.tsx:1-4` (imports), `:20-52` (`ServiceRow`), `:163-173` (section wrapper)
- Test: `src/components/ServicesSection.test.tsx`

**Interfaces:**
- Consumes: `ensureGsapPlugins`/`gsap` (Task 7), `useReducedMotion` (Task 2), `.clip-corner-sm` (Task 10, applied to the highlight badge).

- [ ] **Step 1: Write the failing test**

Create `src/components/ServicesSection.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ServicesSection } from './ServicesSection'

vi.mock('@/lib/gsap', () => ({
  ensureGsapPlugins: vi.fn(),
  gsap: { context: () => ({ revert: () => {} }) },
}))

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}))

describe('ServicesSection', () => {
  it('renders every service name', () => {
    render(<ServicesSection />)
    expect(screen.getByText('Gestão de Redes Sociais')).toBeInTheDocument()
    expect(screen.getByText('Tráfego Pago')).toBeInTheDocument()
    expect(screen.getByText('Estratégia de Conteúdo')).toBeInTheDocument()
    expect(screen.getByText('Consultoria & Mentoria')).toBeInTheDocument()
    expect(screen.getByText('Lançamentos Digitais')).toBeInTheDocument()
  })

  it('does not apply the lg:sticky class to rows when reduced motion is preferred', () => {
    render(<ServicesSection />)
    const row = screen.getByText('Gestão de Redes Sociais').closest('li')
    expect(row?.className).not.toContain('lg:sticky')
  })

  it('renders the sequential section label', () => {
    render(<ServicesSection />)
    expect(screen.getByText('04 — Serviços')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- ServicesSection`
Expected: FAIL — `useReducedMotion` import doesn't exist in the current file yet, and rows have no sticky class logic.

- [ ] **Step 3: Write the implementation**

In `src/components/ServicesSection.tsx`, change the import block (lines 1–4) to:

```tsx
import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { LayoutGrid, TrendingUp, FileText, Lightbulb, Rocket, ArrowUpRight } from 'lucide-react'
import { services, profile, type Service } from '@/data/portfolioData'
import { cn } from '@/lib/utils'
import { ensureGsapPlugins, gsap } from '@/lib/gsap'
import { useReducedMotion } from '@/hooks/useReducedMotion'
```

Replace the `ServiceRow` function (currently lines 20–52's opening through the closing of the accent-line `<span>` block, i.e. lines 20–51) with:

```tsx
interface ServiceRowProps {
  service: Service
  index: number
  whatsappUrl: string
  reducedMotion: boolean
}

function ServiceRow({ service, index, whatsappUrl, reducedMotion }: ServiceRowProps) {
  const IconName = service.icon as keyof typeof ICON_MAP
  const Icon = ICON_MAP[IconName] ?? LayoutGrid

  return (
    <motion.li
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, ease: EASE, delay: index * 0.06 }}
      className={cn(
        'list-none border-b border-border last:border-b-0 bg-background',
        !reducedMotion && 'lg:sticky',
      )}
      style={!reducedMotion ? { top: 88 + index * 14 } : undefined}
    >
      <div
        className={cn(
          'group relative -mx-3 px-3 lg:-mx-5 lg:px-5',
          'py-8 lg:py-10 rounded-xl',
          'transition-colors duration-200',
          'hover:bg-muted/40',
          service.highlight && 'bg-accent-subtle/15 hover:bg-accent-subtle/25'
        )}
      >
        <span
          aria-hidden
          data-accent-line={index}
          className={cn(
            'absolute left-0 top-3 bottom-3 w-[2px] rounded-full bg-accent origin-top',
            service.highlight
              ? 'opacity-100'
              : 'opacity-0 scale-y-0 group-hover:opacity-100 group-hover:scale-y-100 transition-all duration-500 ease-out'
          )}
        />
```

Keep everything from the original `<div className="flex flex-col lg:flex-row ...">` (original line 53) through the end of `ServiceRow` (original line 159, the closing `)` / `}`) unchanged, **except** add `clip-corner-sm` to the highlight badge's className. Find (originally around line 85–92):

```tsx
                {service.highlight && (
                  <span className={cn(
                    'px-2.5 py-0.5 rounded-full',
                    'text-[10px] font-semibold uppercase tracking-label',
                    'bg-accent text-accent-foreground'
                  )}>
                    ★ Mais Procurado
                  </span>
                )}
```

Replace with:

```tsx
                {service.highlight && (
                  <span className={cn(
                    'px-2.5 py-0.5 clip-corner-sm',
                    'text-[10px] font-semibold uppercase tracking-label',
                    'bg-accent text-accent-foreground'
                  )}>
                    ★ Mais Procurado
                  </span>
                )}
```

Now update `ServicesSection` (originally lines 163–213). Replace:

```tsx
export function ServicesSection() {
  const whatsappUrl = profile.socials.find(s => s.platform === 'whatsapp')?.url ?? '#'

  return (
    <section id="servicos" className="bg-background">
```

with:

```tsx
export function ServicesSection() {
  const whatsappUrl = profile.socials.find(s => s.platform === 'whatsapp')?.url ?? '#'
  const listRef = useRef<HTMLUListElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const list = listRef.current
    if (!list) return

    ensureGsapPlugins()
    const ctx = gsap.context(() => {
      const lines = list.querySelectorAll<HTMLElement>('[data-accent-line]')
      lines.forEach(line => {
        const row = line.closest('li')
        if (!row) return
        gsap.fromTo(
          line,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: row, start: 'top 85%', end: 'top 45%', scrub: true },
          },
        )
      })
    }, list)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section id="servicos" className="bg-background">
```

And find the list rendering (originally lines 203–212):

```tsx
        <ul className="border-t border-border p-0 m-0">
          {services.map((service, i) => (
            <ServiceRow
              key={service.id}
              service={service}
              index={i}
              whatsappUrl={whatsappUrl}
            />
          ))}
        </ul>
```

Replace with:

```tsx
        <ul ref={listRef} className="border-t border-border p-0 m-0">
          {services.map((service, i) => (
            <ServiceRow
              key={service.id}
              service={service}
              index={i}
              whatsappUrl={whatsappUrl}
              reducedMotion={reducedMotion}
            />
          ))}
        </ul>
```

Finally, fix the section's eyebrow label so the numbering stays sequential with the rest of the redesign (Sobre=02, Histórias=03, Serviços=04, Depoimentos=05, Contato=06). Find (originally around line 184):

```tsx
            <span className="text-[11px] uppercase tracking-label font-medium text-muted-foreground">
              02 — Serviços
            </span>
```

Replace with:

```tsx
            <span className="text-[11px] uppercase tracking-label font-medium text-muted-foreground">
              04 — Serviços
            </span>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- ServicesSection`
Expected: PASS (3 tests)

- [ ] **Step 5: Manual verification**

Run: `npm run dev`. On desktop width, scroll through Services — confirm each row's left accent line draws in as it scrolls into view, and rows stack slightly on top of each other. On mobile width, confirm rows behave like the original static list with no stacking. Emulate `prefers-reduced-motion: reduce` — confirm no stacking and no scrub animation.

- [ ] **Step 6: Run lint and build**

Run: `npm run lint && npm run build`
Expected: both exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/components/ServicesSection.tsx src/components/ServicesSection.test.tsx
git commit -m "feat: add scroll-scrubbed accent line and sticky-stacking to services"
```

---

### Task 21: Restyle `TestimonialsSection` chrome

**Files:**
- Modify: `src/components/TestimonialsSection.tsx:45-55` (section header)
- Test: `src/components/TestimonialsSection.test.tsx`

**Interfaces:**
- Consumes: `.grain-overlay` CSS utility (Task 10). `CircularTestimonials` usage stays functionally unchanged.

- [ ] **Step 1: Write the failing test**

Create `src/components/TestimonialsSection.test.tsx`:

```tsx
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- TestimonialsSection`
Expected: FAIL — current label reads `03 — Depoimentos`, there's no opening quote mark element, and the section has no `grain-overlay` class.

- [ ] **Step 3: Write the implementation**

In `src/components/TestimonialsSection.tsx`, replace the opening `<section>` tag (currently lines 19–23):

```tsx
    <section
      id="depoimentos"
      className="relative"
      style={{ backgroundColor: '#080808' }}
    >
```

with:

```tsx
    <section
      id="depoimentos"
      className="relative grain-overlay"
      style={{ backgroundColor: '#080808' }}
    >
```

Then replace the section header block (currently lines 37–56):

```tsx
        {/* ── Cabeçalho da seção ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mb-10 lg:mb-14"
        >
          <span className="text-[11px] uppercase tracking-label font-medium text-muted-foreground">
            03 — Depoimentos
          </span>
          <h2 className={cn(
            'font-serif font-light text-foreground mt-2',
            'text-display-md tracking-editorial'
          )}>
            O que dizem
            <br />
            <em className="not-italic italic text-accent">sobre o trabalho</em>
          </h2>
        </motion.div>
```

with:

```tsx
        {/* ── Cabeçalho da seção ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mb-10 lg:mb-14 relative"
        >
          <span
            aria-hidden
            className="absolute -top-6 left-0 font-serif text-[6rem] leading-none text-accent/15 select-none"
          >
            "
          </span>
          <span className="relative text-[11px] uppercase tracking-label font-medium text-muted-foreground">
            05 — Depoimentos
          </span>
          <h2 className={cn(
            'font-serif font-light text-foreground mt-2 relative',
            'text-display-md tracking-editorial'
          )}>
            O que dizem
            <br />
            <em className="not-italic italic text-accent">sobre o trabalho</em>
          </h2>
        </motion.div>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- TestimonialsSection`
Expected: PASS (2 tests)

- [ ] **Step 5: Manual verification**

Run: `npm run dev`. Confirm the Depoimentos section shows a large faded serif quotation mark behind the "05 — Depoimentos" label, a subtle film-grain texture is visible across the dark background (more visible in dark mode than light, per the `.dark .grain-overlay::after` rule from Task 10), and the carousel below still autoplays and drags as before.

- [ ] **Step 6: Run lint and build**

Run: `npm run lint && npm run build`
Expected: both exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/components/TestimonialsSection.tsx src/components/TestimonialsSection.test.tsx
git commit -m "style: restyle testimonials section header with opening quote mark"
```

---

### Task 22: Rebuild `ContactSection` closing spread

**Files:**
- Modify: `src/components/ContactSection.tsx:1-10` (imports), `:86-100` (headline)
- Test: `src/components/ContactSection.test.tsx`

**Interfaces:**
- Consumes: `SplitReveal` (Task 13).

- [ ] **Step 1: Write the failing test**

Create `src/components/ContactSection.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ContactSection } from './ContactSection'

vi.mock('@/lib/gsap', () => ({
  ensureGsapPlugins: vi.fn(),
  gsap: { fromTo: vi.fn(() => ({ kill: vi.fn() })), set: vi.fn() },
}))

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}))

describe('ContactSection', () => {
  it('renders the section label as 06 — Contato', () => {
    render(<ContactSection />)
    expect(screen.getByText('06 — Contato')).toBeInTheDocument()
  })

  it('still renders the whatsapp CTA', () => {
    render(<ContactSection />)
    expect(screen.getByText('Falar no WhatsApp').closest('a')).toHaveAttribute(
      'href',
      expect.stringContaining('wa.me'),
    )
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- ContactSection`
Expected: FAIL — current label reads `04 — Contato`.

- [ ] **Step 3: Write the implementation**

In `src/components/ContactSection.tsx`, add the import (after the existing imports, line 6):

```ts
import { SplitReveal } from '@/components/ui/SplitReveal'
```

Replace the label span (currently lines 80–84):

```tsx
          <motion.div variants={fadeUp}>
            <span className="text-[11px] uppercase tracking-label font-medium text-muted-foreground">
              04 — Contato
            </span>
          </motion.div>
```

with:

```tsx
          <motion.div variants={fadeUp}>
            <span className="text-[11px] uppercase tracking-label font-medium text-muted-foreground">
              06 — Contato
            </span>
          </motion.div>
```

Replace the headline block (currently lines 86–100):

```tsx
          {/* ── Título provocativo ── */}
          <motion.h2
            variants={fadeUp}
            className={cn(
              'font-serif font-light tracking-editorial leading-[1.05]',
              'text-display-xl lg:text-display-2xl',
              'text-foreground mt-6 mb-0'
            )}
          >
            Pronta para elevar
            <br />
            o posicionamento
            <br />
            <span className="italic text-accent">da sua marca?</span>
          </motion.h2>
```

with:

```tsx
          {/* ── Título provocativo — reveal por caractere ── */}
          <motion.h2
            variants={fadeUp}
            className={cn(
              'font-serif font-light tracking-editorial leading-[1.05]',
              'text-display-xl lg:text-display-2xl',
              'text-foreground mt-6 mb-0'
            )}
          >
            <SplitReveal text="Pronta para elevar" />
            <br />
            <SplitReveal text="o posicionamento" delay={0.15} />
            <br />
            <span className="italic text-accent">
              <SplitReveal text="da sua marca?" delay={0.3} />
            </span>
          </motion.h2>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- ContactSection`
Expected: PASS (2 tests)

- [ ] **Step 5: Manual verification**

Run: `npm run dev`. Scroll to Contact — confirm the closing headline reveals character-by-character, the WhatsApp/email/Instagram links and the contact form still work exactly as before (submitting opens Gmail Web with prefilled subject/body), and the footer + creator credit card render unchanged.

- [ ] **Step 6: Run lint and build**

Run: `npm run lint && npm run build`
Expected: both exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/components/ContactSection.tsx src/components/ContactSection.test.tsx
git commit -m "feat: add split-text reveal to contact closing headline"
```

---

### Task 23: Full integration pass

**Files:** none (verification only)

**Interfaces:** none — this task only verifies the assembled site.

- [ ] **Step 1: Run the full automated suite**

Run: `npm run lint && npm run build && npm test`
Expected: all three exit 0.

- [ ] **Step 2: Manual QA in a running browser**

Run: `npm run dev`, open the local URL, and walk through:
- Toggle the theme in the header (desktop and mobile menu) — confirm it flips instantly, no flash, and survives a page reload.
- Clear `localStorage`, set the OS to light mode, reload — site opens in light mode. Set OS to dark, reload — site opens in dark mode.
- Scroll the full page top to bottom on a desktop-width window: Hero (split-text reveal, parallax photo, film caption, magnetic CTA) → Stats (count-up) → About (photo pin, paragraph scroll-opacity) → Gallery (drag still works, "Ver Todas as Histórias" opens `FullGallery`) → Services (accent-line scrub, sticky-stacking) → Brands (scroll-velocity marquee, pauses on hover) → Testimonials (carousel autoplay/drag unaffected) → Contact (split-text headline, form submits via Gmail Web, footer/credit card intact).
- Resize to a mobile width (or use DevTools device toolbar): confirm no section uses pin/scroll-jacking, the custom cursor is absent, and all sections still read top-to-bottom without overlap or clipping.
- In DevTools, emulate `prefers-reduced-motion: reduce` and reload: confirm count-up numbers show final values immediately, About has no pin/scroll-opacity, Services has no stacking/scrub, Brands renders as a static wrapped list, Hero/Contact text appears fully visible without character stagger, and no custom cursor appears.
- Click through every external link (WhatsApp, e-mail, Instagram, LinkedIn, GitHub credit link) and confirm they still point to the same URLs as before this plan.

- [ ] **Step 3: Fix any regressions found**

If any manual QA check fails, fix it directly in the relevant component file from the task above that owns it, re-run `npm run lint && npm run build && npm test`, and re-check the specific failing item in the browser.

- [ ] **Step 4: Commit (only if fixes were needed in Step 3)**

```bash
git add -A
git commit -m "fix: address integration QA findings from landing page redesign"
```
