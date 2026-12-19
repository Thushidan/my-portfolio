import { ChevronsDown, Hand } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react'
import { RUNE_ORDER, RUNE_PATHS } from '../../components/ui/runes'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useSound } from '../../hooks/useSound'
import { loadGsap } from '../../lib/gsap'
import { live, useScene } from '../../scene/sceneBus'
import { useGameStore } from '../../store/useGameStore'
import { burst, preloadBurst } from './portalBurst'

const HOLD_SECONDS = 1.5
const RING = 2 * Math.PI * 54

// Where the eight runes sit on the 2D arch (viewBox 320×360), matching the 3D one.
const RUNE_SPOTS_2D: [number, number][] = [
  [70, 292],
  [70, 226],
  ...[150, 112, 68, 30].map((deg): [number, number] => {
    const a = (deg * Math.PI) / 180
    return [160 + Math.cos(a) * 90, 170 - Math.sin(a) * 90]
  }),
  [250, 226],
  [250, 292],
]

// The portal drawn flat: shown before the 3D world is ready, and instead of it
// when WebGL isn't available.
function PortalArt({ runes }: { runes: RefObject<(SVGGElement | null)[]> }) {
  return (
    <svg viewBox="0 0 320 360" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="portal-glow" cx="50%" cy="60%" r="60%">
          <stop offset="0%" stopColor="#2BE47F" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#3BA4FF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#071A33" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="160" cy="330" rx="150" ry="16" fill="#0F3D2B" opacity="0.5" />
      <rect x="40" y="318" width="240" height="16" rx="3" fill="#0e1513" />
      <rect x="58" y="304" width="204" height="16" rx="3" fill="#111a17" />
      <path d="M90 304V170a70 70 0 0 1 140 0v134z" fill="url(#portal-glow)" className="animate-rune-pulse" />
      <path
        d="M50 304V170a110 110 0 0 1 220 0v134h-40V170a70 70 0 0 0-140 0v134z"
        fill="#121a17"
        stroke="#22302a"
        strokeWidth="2"
      />
      {/* Joints between the stones */}
      <path
        d="M50 262h40M50 218h40M230 262h40M230 218h40M50 170h40M230 170h40M65 108l33 22M108 70l20 32M160 60v40M212 70l-20 32M255 108l-33 22"
        stroke="#22302a"
        strokeWidth="2"
      />
      <path d="M78 240l-6 10 8 8-5 12" stroke="#2BE47F" strokeWidth="1.5" fill="none" opacity="0.5" />
      {RUNE_ORDER.map((rune, i) => (
        <g
          key={rune}
          ref={(g) => {
            runes.current[i] = g
          }}
          transform={`translate(${RUNE_SPOTS_2D[i][0] - 10} ${RUNE_SPOTS_2D[i][1] - 10}) scale(${20 / 24})`}
          className="text-[#1c4632] transition-[color,filter] duration-300 data-lit:text-[#8dffc4] data-lit:drop-shadow-[0_0_6px_#2BE47F]"
        >
          <path
            d={RUNE_PATHS[rune]}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}
    </svg>
  )
}

type Props = {
  /** The portal has started to open: keep this mounted until onFinished. */
  onOpening(): void
  /** The camp is now behind the flash: the intro is complete. */
  onOpened(): void
  /** The flash has faded. */
  onFinished(): void
}

// The first-visit intro: hold (or scroll) to charge the portal, then fly through.
export default function PortalIntro({ onOpening, onOpened, onFinished }: Props) {
  const reduce = useReducedMotion()
  const sound = useSound()
  const ready = useScene((state) => state.ready)
  const setIntroSeen = useGameStore((state) => state.setIntroSeen)
  const [opening, setOpening] = useState(false)

  const spacer = useRef<HTMLDivElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const flash = useRef<HTMLDivElement>(null)
  const sparks = useRef<HTMLDivElement>(null)
  const runes = useRef<(SVGGElement | null)[]>([])
  const charge = useRef({ hold: 0, scroll: 0, holding: false, lit: 0, opening: false, primed: false })

  // The camp is revealed (under the flash, or after the fade).
  const finish = () => {
    live.fly = 0
    live.charge = 0
    useScene.getState().setPhase('camp')
    setIntroSeen(true)
    window.scrollTo({ top: 0, behavior: 'instant' })
    onOpened()
  }

  const fadeOut = () => {
    const ui = overlay.current
    if (ui) {
      ui.style.transition = 'opacity 300ms ease'
      ui.style.opacity = '0'
    }
    window.setTimeout(() => {
      finish()
      onFinished()
    }, 320)
  }

  const open = async (how: 'charge' | 'skip') => {
    const state = charge.current
    if (state.opening) return
    state.opening = true
    state.holding = false
    setOpening(true)
    onOpening()
    // No scrolling while the portal opens: trackpad momentum would carry on into the camp.
    document.documentElement.style.overflow = 'hidden'

    // Skip, reduced motion, or no 3D world: a simple crossfade.
    if (how === 'skip' || reduce || !useScene.getState().ready) return fadeOut()

    sound.whoosh()
    if (sparks.current) void burst(sparks.current, window.innerWidth < 768 ? 30 : 70)
    useScene.getState().setPhase('opening')
    const { gsap } = await loadGsap()
    const timeline = gsap.timeline()
    timeline.to(overlay.current, { opacity: 0, duration: 0.3 }, 0)
    timeline.to(live, { fly: 1, duration: 1.15, ease: 'power2.in' }, 0)
    timeline.to(flash.current, { opacity: 1, duration: 0.28, ease: 'power1.in' }, 0.88)
    timeline.call(finish, [], 1.18)
    timeline.to(flash.current, { opacity: 0, duration: 0.9, ease: 'power2.out' }, 1.3)
    timeline.call(onFinished, [], 2.25)
  }

  // Draw the charge: ring, 2D runes, chimes; open at full charge.
  const tick = useEffectEvent((seconds: number) => {
    const state = charge.current
    if (state.opening) return
    state.hold = state.holding
      ? Math.min(1, state.hold + seconds / HOLD_SECONDS)
      : Math.max(0, state.hold - seconds / 0.9)
    const value = Math.max(state.hold, state.scroll)
    if (value === live.charge) return
    live.charge = value
    live.redraw()
    if (value > 0.02 && !state.primed) {
      state.primed = true
      void preloadBurst()
      void loadGsap()
    }
    ring.current?.setAttribute('stroke-dashoffset', String(RING * (1 - value)))
    const lit = value * RUNE_ORDER.length
    runes.current.forEach((rune, i) => rune?.toggleAttribute('data-lit', lit > i + 0.1))
    const count = Math.min(RUNE_ORDER.length, Math.floor(lit - 0.1) + 1)
    for (let i = state.lit; i < count; i++) sound.chime(i)
    state.lit = Math.max(0, count)
    if (value >= 1) void open('charge')
  })

  useEffect(() => {
    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      tick(Math.min((now - last) / 1000, 0.1))
      last = now
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [])

  // Scrolling down through the spacer charges the portal too (GSAP ScrollTrigger).
  useEffect(() => {
    let cancelled = false
    let kill = () => {}
    void loadGsap().then(({ ScrollTrigger }) => {
      if (cancelled || !spacer.current) return
      const trigger = ScrollTrigger.create({
        trigger: spacer.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          charge.current.scroll = Math.min(1, self.progress * 1.03)
        },
      })
      kill = () => trigger.kill()
    })
    return () => {
      cancelled = true
      kill()
    }
  }, [])

  useEffect(
    () => () => {
      live.charge = 0
      live.fly = 0
      document.documentElement.style.overflow = ''
    },
    [],
  )

  const startHold = () => {
    charge.current.holding = true
  }
  const stopHold = () => {
    charge.current.holding = false
  }
  const isHoldKey = (key: string) => key === ' ' || key === 'Enter'

  return (
    <>
      {/* Scroll track: scrolling through it charges the portal. */}
      <div ref={spacer} aria-hidden className="hidden h-[220svh] intro-new:block" />

      <div
        ref={overlay}
        role="region"
        aria-label="Portal"
        className="pointer-events-none fixed inset-0 z-30 hidden flex-col items-center justify-end intro-new:flex"
      >
        <div
          className={`absolute top-[14svh] left-1/2 h-[42svh] w-[min(82vw,37svh)] -translate-x-1/2 transition-opacity duration-700 ${
            ready ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <PortalArt runes={runes} />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[48svh] bg-linear-to-t from-void via-void/75 to-transparent" />

        <div className="pointer-events-auto relative flex flex-col items-center gap-3 px-6 pb-[max(5.5rem,env(safe-area-inset-bottom))] text-center sm:pb-20">
          <p className="font-display text-xs font-bold tracking-[0.35em] text-frost uppercase">
            The Realm of Thushidan
          </p>
          <p className="text-glow font-display text-[clamp(1.6rem,2vw+1rem,2.6rem)] leading-tight font-bold text-bone">
            A portal stands before you
          </p>
          <button
            type="button"
            disabled={opening}
            aria-describedby="portal-hint"
            className="group relative mt-3 grid size-28 touch-none place-items-center rounded-full select-none [-webkit-touch-callout:none]"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              startHold()
            }}
            onPointerUp={stopHold}
            onPointerCancel={stopHold}
            onLostPointerCapture={stopHold}
            onKeyDown={(event) => {
              if (!isHoldKey(event.key)) return
              event.preventDefault()
              if (!event.repeat) startHold()
            }}
            onKeyUp={(event) => {
              if (!isHoldKey(event.key)) return
              event.preventDefault()
              stopHold()
            }}
            onBlur={stopHold}
            // Screen readers activate with a single click and can't hold: open straight away.
            onClick={(event) => {
              if (event.detail === 0) void open('charge')
            }}
            onContextMenu={(event) => event.preventDefault()}
          >
            <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="rgb(10 15 13 / 0.85)"
                stroke="rgb(138 156 148 / 0.35)"
                strokeWidth="3"
              />
              <circle
                ref={ring}
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="url(#charge-gradient)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={RING}
                strokeDashoffset={RING}
              />
              <defs>
                <linearGradient id="charge-gradient">
                  <stop offset="0%" stopColor="#2BE47F" />
                  <stop offset="100%" stopColor="#3BA4FF" />
                </linearGradient>
              </defs>
            </svg>
            <Hand
              className="relative size-9 text-venom transition-transform group-active:scale-90"
              aria-hidden
            />
            <span className="sr-only">Hold to open the portal</span>
          </button>
          <p id="portal-hint" className="text-bone">
            <span className="font-bold">Hold to open the portal</span>
            <span className="mt-1 block text-sm text-ash">
              Press and hold, hold <kbd className="font-sans font-bold text-frost">Space</kbd>, or scroll down
            </span>
          </p>
          <ChevronsDown className="size-5 animate-bounce text-frost" aria-hidden />
        </div>

        <button
          type="button"
          onClick={() => void open('skip')}
          disabled={opening}
          className="pointer-events-auto absolute bottom-3 left-3 min-h-11 rounded-full border border-ash/30 bg-obsidian/85 px-5 text-sm font-semibold text-bone backdrop-blur-md transition-colors hover:border-venom hover:text-venom sm:bottom-6 sm:left-6"
        >
          Skip intro
        </button>
      </div>

      {/* Sparks and the green-blue flash of the portal opening */}
      <div ref={sparks} aria-hidden className="pointer-events-none fixed inset-0 z-30" />
      <div
        ref={flash}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-30 bg-[radial-gradient(circle_at_50%_50%,#e9fff3_0%,#2BE47F_30%,#3BA4FF_65%,#071A33_100%)] opacity-0"
      />
    </>
  )
}
