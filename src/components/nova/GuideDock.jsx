import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Clapperboard, Flag, RotateCcw, X, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { BOT_NAME, MENU_TEXT, TOUR } from '../../data/tour'
import { novaEmit } from '../../lib/novaEvents'
import Bot from './Bot'
import { useTypewriter } from './useTypewriter'

const ease = [0.16, 1, 0.3, 1]

const bubbleMotion = {
  initial: { opacity: 0, y: 24, rotateX: -25, scale: 0.94 },
  animate: { opacity: 1, y: 0, rotateX: 0, scale: 1, transition: { duration: 0.45, ease } },
  exit: { opacity: 0, y: 12, scale: 0.96, transition: { duration: 0.2 } },
}

const bubbleClass =
  'pointer-events-auto relative min-w-0 flex-1 origin-bottom-right rounded-2xl border border-emerald-400/30 bg-zinc-950/90 p-4 shadow-[0_0_50px_rgb(52_211_153/0.15)] backdrop-blur-xl sm:w-[380px] sm:flex-none sm:p-5'

// Typed text that reserves its full height, so the bubble doesn't grow while typing.
function Speech({ text, typed }) {
  return (
    <div className="relative mt-2 text-sm leading-relaxed text-zinc-200 sm:mt-3 sm:text-[15px]">
      <p aria-hidden className="invisible">{text}</p>
      <p aria-hidden className="absolute inset-0 cursor-default" onClick={typed.skip}>
        {typed.shown}
        {!typed.done && <span className="ml-0.5 animate-pulse text-emerald-400">▍</span>}
      </p>
      <p className="sr-only" aria-live="polite">{text}</p>
    </div>
  )
}

function Tail() {
  return (
    <span
      aria-hidden
      className="absolute -right-[7px] bottom-8 size-3 rotate-45 border-t border-r border-emerald-400/30 bg-zinc-950"
    />
  )
}

function TourBubble({ step, typed, onStep, onEnd }) {
  const [actionDone, setActionDone] = useState(false)
  const stop = TOUR[step]
  const Icon = stop.icon
  const last = step === TOUR.length - 1

  function runAction() {
    novaEmit(stop.action.type, stop.action.payload)
    setActionDone(true)
  }

  return (
    <motion.section {...bubbleMotion} aria-label={`${BOT_NAME} tour, step ${step + 1} of ${TOUR.length}: ${stop.label}`} className={bubbleClass}>
      <Tail />
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-emerald-400 uppercase">
          <Icon className="size-3.5" aria-hidden />
          {stop.label}
          <span className="text-zinc-600">
            {step + 1}/{TOUR.length}
          </span>
        </p>
        <button
          type="button"
          onClick={onEnd}
          aria-label="End the tour"
          className="rounded-md p-1 text-zinc-500 transition-colors hover:text-emerald-300"
        >
          <X className="size-4" />
        </button>
      </div>

      <Speech text={stop.text} typed={typed} />

      {stop.action && (
        <motion.button
          type="button"
          onClick={runAction}
          whileTap={{ scale: 0.95 }}
          className={`mt-4 inline-flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-xs transition-colors ${
            actionDone
              ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200'
              : 'border-emerald-400/30 text-emerald-300 hover:bg-emerald-400/10'
          }`}
        >
          {actionDone ? <Check className="size-3.5" /> : <Zap className="size-3.5" />}
          {actionDone ? 'Done! Try it again?' : stop.action.label}
        </motion.button>
      )}

      <div className="mt-5 flex items-center gap-3">
        <div className="flex flex-1 gap-1">
          {TOUR.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onStep(i)}
              aria-label={`Go to step ${i + 1}: ${s.label}`}
              aria-current={i === step ? 'step' : undefined}
              className="group flex h-4 flex-1 items-center"
            >
              <span
                className={`h-1 w-full rounded-full transition-colors ${
                  i <= step ? 'bg-emerald-400 shadow-[0_0_8px_rgb(52_211_153/0.7)]' : 'bg-white/10 group-hover:bg-white/25'
                }`}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onStep(step - 1)}
          disabled={step === 0}
          aria-label="Previous stop"
          className="rounded-full border border-white/10 p-2 text-zinc-400 transition-colors hover:border-emerald-400/40 hover:text-emerald-300 disabled:opacity-30"
        >
          <ArrowLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => (last ? onEnd() : onStep(step + 1))}
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-black shadow-[0_0_20px_rgb(52_211_153/0.4)]"
        >
          {last ? (
            <>
              Finish <Flag className="size-4" />
            </>
          ) : (
            <>
              Next <ArrowRight className="size-4" />
            </>
          )}
        </button>
      </div>
    </motion.section>
  )
}

function MenuBubble({ typed, onClose, onStartTour, onReplayIntro }) {
  return (
    <motion.section {...bubbleMotion} aria-label={`${BOT_NAME}, the portfolio guide`} className={bubbleClass}>
      <Tail />
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] tracking-[0.2em] text-emerald-400 uppercase">{BOT_NAME} · guide</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-md p-1 text-zinc-500 transition-colors hover:text-emerald-300"
        >
          <X className="size-4" />
        </button>
      </div>
      <Speech text={MENU_TEXT} typed={typed} />
      <div className="mt-4 grid grid-cols-2 gap-2">
        {TOUR.map(({ id, label, icon: Icon }, i) => (
          <motion.button
            key={id}
            type="button"
            onClick={() => onStartTour(i)}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.04 }}
            whileHover={{ y: -2 }}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-left text-sm text-zinc-300 transition-colors hover:border-emerald-400/40 hover:text-emerald-300"
          >
            <Icon className="size-4 shrink-0 text-emerald-400" aria-hidden />
            {label}
          </motion.button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={() => onStartTour(0)}
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-black"
        >
          <RotateCcw className="size-4" /> Full tour
        </button>
        <button
          type="button"
          onClick={onReplayIntro}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-sm text-zinc-300 transition-colors hover:border-emerald-400/50 hover:text-emerald-300"
        >
          <Clapperboard className="size-4" /> Replay intro
        </button>
      </div>
    </motion.section>
  )
}

// Nova's home in the corner: speech bubbles for the tour and the menu, plus the bot itself.
export default function GuideDock({ touring, step, onStep, onEnd, onStartTour, onReplayIntro }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [hint, setHint] = useState(false)
  const text = touring ? TOUR[step].text : menuOpen ? MENU_TEXT : ''
  const typed = useTypewriter(text)

  // After the intro or a tour, Nova briefly reminds visitors it's there.
  useEffect(() => {
    if (touring) return
    const show = setTimeout(() => setHint(true), 900)
    const hide = setTimeout(() => setHint(false), 7000)
    return () => {
      clearTimeout(show)
      clearTimeout(hide)
    }
  }, [touring])

  // Keyboard: ← → move through the tour, Esc ends it or closes the menu.
  useEffect(() => {
    if (!touring && !menuOpen) return
    const onKey = (event) => {
      if (event.target instanceof Element && event.target.closest('input, textarea, [contenteditable="true"]')) return
      if (event.key === 'Escape') {
        if (touring) onEnd()
        else setMenuOpen(false)
      } else if (touring && event.key === 'ArrowRight') {
        event.preventDefault()
        if (step < TOUR.length - 1) onStep(step + 1)
        else onEnd()
      } else if (touring && event.key === 'ArrowLeft' && step > 0) {
        event.preventDefault()
        onStep(step - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [touring, menuOpen, step, onStep, onEnd])

  function handleBotClick() {
    if (touring) {
      typed.skip()
      return
    }
    setHint(false)
    setMenuOpen((open) => !open)
  }

  function startFrom(index) {
    setMenuOpen(false)
    onStartTour(index)
  }

  function replayIntro() {
    setMenuOpen(false)
    onReplayIntro()
  }

  return (
    <div className="pointer-events-none fixed right-3 bottom-3 left-3 z-[80] flex items-end justify-end gap-2 perspective-[1200px] sm:left-auto sm:right-6 sm:bottom-6">
      <AnimatePresence mode="wait">
        {touring && <TourBubble key={`step-${step}`} step={step} typed={typed} onStep={onStep} onEnd={onEnd} />}
        {!touring && menuOpen && (
          <MenuBubble
            key="menu"
            typed={typed}
            onClose={() => setMenuOpen(false)}
            onStartTour={startFrom}
            onReplayIntro={replayIntro}
          />
        )}
        {!touring && !menuOpen && hint && (
          <motion.button
            key="hint"
            type="button"
            {...bubbleMotion}
            onClick={handleBotClick}
            className="pointer-events-auto relative mb-6 rounded-2xl border border-emerald-400/30 bg-zinc-950/90 px-4 py-3 text-left text-sm text-zinc-200 backdrop-blur-xl"
          >
            <Tail />
            Need a guide? <span className="text-emerald-300">Tap me for a tour.</span>
          </motion.button>
        )}
      </AnimatePresence>

      <motion.button
        layoutId="nova-bot"
        type="button"
        onClick={handleBotClick}
        aria-label={touring ? `${BOT_NAME}: show the full message` : `${menuOpen ? 'Close' : 'Open'} ${BOT_NAME}, the portfolio guide`}
        aria-expanded={touring ? undefined : menuOpen}
        transition={{ duration: 0.9, ease }}
        className="group pointer-events-auto relative shrink-0 rounded-full"
      >
        {!touring && !menuOpen && (
          <motion.span
            aria-hidden
            className="absolute inset-x-1 bottom-0 h-1/2 rounded-full border border-emerald-400/40"
            animate={{ scale: [0.8, 1.3], opacity: [0.6, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
        <motion.div whileHover={{ y: -4, rotate: -4 }} whileTap={{ scale: 0.92 }}>
          <Bot scale={0.42} talking={(touring || menuOpen) && !typed.done} waving={hint && !menuOpen && !touring} />
        </motion.div>
      </motion.button>
    </div>
  )
}
