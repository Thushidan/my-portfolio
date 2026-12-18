import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Compass, Rocket, SkipForward } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { BOOT_LINES, BOT_NAME, INTRO_GREETING } from '../../data/tour'
import Bot from './Bot'
import { useTypewriter } from './useTypewriter'

const ease = [0.16, 1, 0.3, 1]

function BootLog({ count }) {
  const shown = Math.min(count, BOOT_LINES.length)
  return (
    <motion.div
      key="boot"
      exit={{ opacity: 0, scale: 0.96, filter: 'blur(8px)' }}
      transition={{ duration: 0.35 }}
      className="w-[min(520px,88vw)] font-mono text-xs text-zinc-400 sm:text-sm"
    >
      <ul className="space-y-2">
        {BOOT_LINES.slice(0, shown).map((line, i) => (
          <motion.li
            key={line}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <span className="text-emerald-500">&gt;</span>
            <span className={i === shown - 1 ? 'text-zinc-100' : ''}>{line}</span>
            <span className="flex-1 border-b border-dotted border-zinc-700" />
            <span className="text-emerald-400">ok</span>
          </motion.li>
        ))}
      </ul>
      <div className="mt-6 h-1 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full bg-emerald-400 shadow-[0_0_12px_rgb(52_211_153/0.9)]"
          animate={{ width: `${(shown / BOOT_LINES.length) * 100}%` }}
          transition={{ duration: 0.25 }}
        />
      </div>
    </motion.div>
  )
}

// Full-screen welcome: a quick boot log, then Nova appears, waves and offers a tour.
export default function IntroScene({ onStart, onSkip }) {
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState('boot')
  const [bootCount, setBootCount] = useState(0)
  const dialogRef = useRef(null)
  const startRef = useRef(null)
  const greeting = useTypewriter(phase === 'greet' ? INTRO_GREETING : '', 22)

  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (phase !== 'boot') return
    const stepMs = reduce ? 60 : 260
    const tick = setInterval(() => setBootCount((n) => n + 1), stepMs)
    const next = setTimeout(() => setPhase('greet'), stepMs * (BOOT_LINES.length + 1) + 250)
    return () => {
      clearInterval(tick)
      clearTimeout(next)
    }
  }, [phase, reduce])

  useEffect(() => {
    if (phase === 'greet' && greeting.done) startRef.current?.focus({ preventScroll: true })
  }, [phase, greeting.done])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onSkip()
      else if (event.key === 'Enter' && phase === 'boot') setPhase('greet')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, onSkip])

  return (
    <motion.div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`Welcome. ${BOT_NAME}, the portfolio guide`}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6, ease } }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black outline-none"
    >
      {/* Backdrop: glow, perspective grid and scanlines */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/2 left-1/2 size-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 perspective-[500px] [mask-image:linear-gradient(to_top,black_20%,transparent)]">
          <div className="absolute inset-x-[-60%] bottom-0 h-[220%] origin-bottom rotate-x-[72deg] grid-lines opacity-40 animate-grid-flow" />
        </div>
        <div className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_3px,rgb(255_255_255/0.025)_3px,rgb(255_255_255/0.025)_4px)]" />
      </div>

      <button
        type="button"
        onClick={onSkip}
        className="absolute top-5 right-5 z-10 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-mono text-xs text-zinc-400 transition-colors hover:border-emerald-400/50 hover:text-emerald-300"
      >
        Skip intro <SkipForward className="size-3.5" />
      </button>

      <AnimatePresence mode="wait">
        {phase === 'boot' ? (
          <BootLog key="boot" count={bootCount} />
        ) : (
          <motion.div key="greet" className="relative flex flex-col items-center px-6 text-center">
            <div className="relative grid place-items-center perspective-[900px]">
              <div aria-hidden className="absolute inset-0 grid place-items-center transform-3d">
                <motion.div
                  className="absolute size-[300px] rounded-full border border-emerald-400/25"
                  style={{ rotateX: 74 }}
                  animate={{ rotateZ: 360 }}
                  transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                >
                  <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-emerald-300 shadow-[0_0_14px_4px_rgb(52_211_153/0.7)]" />
                </motion.div>
                <motion.div
                  className="absolute size-[240px] rounded-full border border-dashed border-emerald-400/20"
                  style={{ rotateX: 74 }}
                  animate={{ rotateZ: -360 }}
                  transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
                />
                <motion.div
                  className="absolute size-[220px] rounded-full border border-emerald-300/40"
                  initial={{ scale: 0.2, opacity: 1 }}
                  animate={{ scale: 1.8, opacity: 0 }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                />
              </div>
              <motion.div
                layoutId="nova-bot"
                initial={{ opacity: 0, scale: 0.3, rotateY: 180, filter: 'brightness(3) blur(6px)' }}
                animate={{ opacity: 1, scale: 1, rotateY: 0, filter: 'brightness(1) blur(0px)' }}
                transition={{ duration: 1, ease }}
                className="relative"
              >
                <Bot scale={1.1} talking={!greeting.done} waving happy={greeting.done} />
              </motion.div>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.25em] text-emerald-400 uppercase"
            >
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
              {BOT_NAME} · portfolio guide online
            </motion.p>

            <div className="relative mt-4 max-w-md text-lg leading-relaxed text-zinc-100 sm:text-xl">
              <p aria-hidden className="invisible">{INTRO_GREETING}</p>
              <p aria-hidden className="absolute inset-0" onClick={greeting.skip}>
                {greeting.shown}
                {!greeting.done && <span className="ml-0.5 animate-pulse text-emerald-400">▍</span>}
              </p>
              <p className="sr-only" aria-live="polite">{INTRO_GREETING}</p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={greeting.done ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.5, ease }}
              className="mt-8 flex flex-wrap justify-center gap-3"
            >
              <button
                ref={startRef}
                type="button"
                onClick={onStart}
                disabled={!greeting.done}
                className="group inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 font-semibold text-black shadow-[0_0_30px_rgb(52_211_153/0.45)] transition-shadow hover:shadow-[0_0_50px_rgb(52_211_153/0.7)]"
              >
                <Rocket className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                Start the tour
              </button>
              <button
                type="button"
                onClick={onSkip}
                disabled={!greeting.done}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-semibold text-white transition-colors hover:border-emerald-400/60 hover:text-emerald-300"
              >
                <Compass className="size-4" />
                Explore on my own
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 font-mono text-[11px] text-zinc-600 sm:block">
        Enter: start tour · Esc: skip
      </p>
    </motion.div>
  )
}
