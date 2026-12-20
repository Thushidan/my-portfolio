import {
  MotionConfig,
  motion,
  useAnimate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from 'framer-motion'
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { NavContext, PointerContext, type Nav } from './app/context'
import Backdrop from './components/Backdrop'
import BottomBar from './components/BottomBar'
import Cursor from './components/Cursor'
import GridLines from './components/GridLines'
import Header from './components/Header'
import Menu from './components/Menu'
import Preloader from './components/Preloader'
import Wipe from './components/Wipe'
import { owner } from './data/content'
import { SECTION_IDS, sectionFromHash, sections, type SectionId } from './data/sections'
import { CURTAIN } from './lib/motion'
import About from './views/About'
import Contact from './views/Contact'
import Experience from './views/Experience'
import Home from './views/Home'
import Skills from './views/Skills'
import Work from './views/Work'

const VIEWS = {
  home: Home,
  about: About,
  experience: Experience,
  work: Work,
  skills: Skills,
  contact: Contact,
}
const TITLE = `${owner.name} — Senior Software Engineer & UI/UX Engineer`
const INTRO_KEY = 'thushidan:intro-seen'

// The view's elements play 'show' one after another as it arrives, and 'exit' as it leaves.
const VIEW: Variants = {
  show: { transition: { delayChildren: 0.35, staggerChildren: 0.09 } },
  exit: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
}

const CLOSED = 'inset(0% 0% 0% 0%)'

function introSeen() {
  try {
    return sessionStorage.getItem(INTRO_KEY) === '1'
  } catch {
    return false
  }
}

function isSectionHash(hash: string) {
  const id = hash.replace(/^#/, '')
  return id === '' || (SECTION_IDS as readonly string[]).includes(id)
}

/** The nearest element around `target` that scrolls vertically (a view that is taller than the screen). */
function scroller(target: EventTarget | null) {
  let element = target instanceof Element ? target : null
  while (element && element !== document.body) {
    if (element instanceof HTMLElement && element.scrollHeight > element.clientHeight + 1) {
      const { overflowY } = getComputedStyle(element)
      if (overflowY === 'auto' || overflowY === 'scroll') return element
    }
    element = element.parentElement
  }
  return null
}

/** Can the content under `target` still scroll in this direction (1 = down)? */
function canScroll(target: EventTarget | null, direction: number) {
  const element = scroller(target)
  if (!element) return false
  return direction > 0
    ? element.scrollTop + element.clientHeight < element.scrollHeight - 2
    : element.scrollTop > 2
}

export default function App() {
  const reduce = useReducedMotion()
  const [section, setSection] = useState<SectionId>(() => sectionFromHash(window.location.hash))
  const [target, setTarget] = useState<SectionId | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [workIndex, setWorkIndex] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [intro, setIntro] = useState(() => !reduce && !introSeen())
  const [ready, setReady] = useState(!intro)
  const [announcement, setAnnouncement] = useState('')
  const [wipe, animateWipe] = useAnimate<HTMLDivElement>()
  const busy = useRef(false)

  // Pointer position for parallax, from -1 to 1 on each axis, smoothed.
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const x = useSpring(pointerX, { stiffness: 45, damping: 18, mass: 0.8 })
  const y = useSpring(pointerY, { stiffness: 45, damping: 18, mass: 0.8 })
  const pointer = useMemo(() => ({ x, y }), [x, y])

  useEffect(() => {
    if (reduce) return
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointerX.set((event.clientX / window.innerWidth) * 2 - 1)
      pointerY.set((event.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduce, pointerX, pointerY])

  // The transition: the view plays its exit, the curtain sweeps over (up when
  // moving forward, down when moving back), the section swaps underneath, and
  // the curtain carries on off the other side as the new view plays in.
  const swap = useCallback(
    async (id: SectionId, push: boolean) => {
      if (busy.current) return
      busy.current = true
      if (push) window.history.pushState(null, '', `#${id}`)
      const forward = SECTION_IDS.indexOf(id) > SECTION_IDS.indexOf(section)

      if (reduce || !wipe.current) {
        setSection(id)
      } else {
        setTarget(id)
        setLeaving(true)
        const from = forward ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)'
        const to = forward ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)'
        await animateWipe(
          wipe.current,
          { clipPath: [from, CLOSED] },
          { duration: 0.75, ease: CURTAIN, delay: 0.15 },
        )
        setSection(id)
        setLeaving(false)
        await animateWipe(
          wipe.current,
          { clipPath: [CLOSED, to] },
          { duration: 0.85, ease: CURTAIN, delay: 0.2 },
        )
        setTarget(null)
      }

      setAnnouncement(
        `${sections[id].label}, section ${SECTION_IDS.indexOf(id) + 1} of ${SECTION_IDS.length}`,
      )
      busy.current = false
      // If focus was inside the view that left, take it to the new view's heading.
      requestAnimationFrame(() => {
        const active = document.activeElement
        if (!active || active === document.body)
          document.getElementById('view-title')?.focus({ preventScroll: true })
      })
    },
    [section, reduce, wipe, animateWipe],
  )

  const go = useCallback(
    (id: SectionId, options?: { work?: number }) => {
      if (options?.work !== undefined) setWorkIndex(options.work)
      if (!ready || id === section) return
      void swap(id, true)
    },
    [ready, section, swap],
  )

  const step = useCallback(
    (direction: 1 | -1) => {
      const next = SECTION_IDS[SECTION_IDS.indexOf(section) + direction]
      if (next) go(next)
    },
    [section, go],
  )
  const next = useCallback(() => step(1), [step])
  const prev = useCallback(() => step(-1), [step])

  useEffect(() => {
    document.title = section === 'home' ? TITLE : `${sections[section].label} — ${owner.name}`
  }, [section])

  // Back and forward buttons.
  const onPopState = useEffectEvent(() => {
    if (!isSectionHash(window.location.hash)) return
    setMenuOpen(false)
    const id = sectionFromHash(window.location.hash)
    if (id !== section) void swap(id, false)
  })
  useEffect(() => {
    const listener = () => onPopState()
    window.addEventListener('popstate', listener)
    return () => window.removeEventListener('popstate', listener)
  }, [])

  // The page never scrolls, so the wheel, the keyboard and swipes move between
  // sections instead (unless a view is taller than the screen and can still scroll).
  const navigate = useEffectEvent((where: 1 | -1 | SectionId) => {
    if (menuOpen || !ready) return
    if (typeof where === 'string') go(where)
    else step(where)
  })
  useEffect(() => {
    // Wheel: one section per gesture; a gesture ends after a short pause.
    let lastWheel = -Infinity
    let total = 0
    let used = false
    const onWheel = (event: WheelEvent) => {
      const fresh = event.timeStamp - lastWheel > 220
      lastWheel = event.timeStamp
      if (fresh) {
        total = 0
        used = false
      }
      if (used || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      if (canScroll(event.target, event.deltaY)) {
        used = true // this gesture scrolls the view; don't also change section at its end
        return
      }
      total += event.deltaY
      if (Math.abs(total) < 40) return
      used = true
      navigate(total > 0 ? 1 : -1)
    }

    const KEYS: Record<string, 1 | -1> = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      const element = event.target instanceof Element ? event.target : null
      if (
        element?.closest(
          'input, textarea, select, [contenteditable="true"], [role="tablist"], [role="dialog"]',
        )
      )
        return
      const direction = KEYS[event.key]
      if (direction) {
        if (canScroll(element, direction)) return
        event.preventDefault()
        navigate(direction)
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault()
        navigate(event.key === 'Home' ? SECTION_IDS[0] : SECTION_IDS[SECTION_IDS.length - 1])
      } else if (/^[1-9]$/.test(event.key) && Number(event.key) <= SECTION_IDS.length) {
        navigate(SECTION_IDS[Number(event.key) - 1])
      }
    }

    let touch: { x: number; y: number; time: number; view: HTMLElement | null; top: number } | null = null
    const onTouchStart = (event: TouchEvent) => {
      const element = event.target instanceof Element ? event.target : null
      if (event.touches.length !== 1 || element?.closest('[data-swipe-own]')) {
        touch = null
        return
      }
      const view = scroller(element)
      const { clientX, clientY } = event.touches[0]
      touch = { x: clientX, y: clientY, time: event.timeStamp, view, top: view?.scrollTop ?? 0 }
    }
    const onTouchEnd = (event: TouchEvent) => {
      const start = touch
      touch = null
      if (!start) return
      const { clientX, clientY } = event.changedTouches[0]
      const dx = clientX - start.x
      const dy = clientY - start.y
      if (event.timeStamp - start.time > 900 || Math.abs(dy) < 60 || Math.abs(dy) < Math.abs(dx) * 1.4) return
      const direction = dy < 0 ? 1 : -1
      if (start.view) {
        // The swipe scrolled the view, or the view can still scroll that way: not a section change.
        if (Math.abs(start.view.scrollTop - start.top) > 2 || canScroll(start.view, direction)) return
      }
      navigate(direction)
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [])

  const lift = useCallback(() => {
    setReady(true)
    try {
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      // Private browsing may refuse storage: the intro simply plays again next time.
    }
  }, [])
  const done = useCallback(() => setIntro(false), [])

  const nav = useMemo<Nav>(
    () => ({ section, ready, go, next, prev, workIndex, setWorkIndex, menuOpen, setMenuOpen }),
    [section, ready, go, next, prev, workIndex, menuOpen],
  )

  const View = VIEWS[section]

  return (
    <MotionConfig reducedMotion="user">
      <NavContext value={nav}>
        <PointerContext value={pointer}>
          <div className="relative h-dvh w-full overflow-hidden bg-ink">
            <button
              type="button"
              onClick={() => document.getElementById('view-title')?.focus()}
              className="label absolute top-3 left-3 z-[80] -translate-y-20 rounded-full bg-bone px-4 py-3 text-ink focus:translate-y-0"
            >
              Skip to content
            </button>

            <Backdrop />
            <GridLines />
            <Header />

            <main className="absolute inset-0 z-20">
              <motion.div
                key={section}
                className="h-full"
                initial="hidden"
                animate={!ready ? 'hidden' : leaving ? 'exit' : 'show'}
                variants={VIEW}
              >
                <View />
              </motion.div>
            </main>

            <BottomBar />
            <Menu />
            <Wipe ref={wipe} target={target} />
            {intro && <Preloader onLift={lift} onDone={done} />}
            <Cursor />
            <p aria-live="polite" className="sr-only">
              {announcement}
            </p>
          </div>
        </PointerContext>
      </NavContext>
    </MotionConfig>
  )
}
