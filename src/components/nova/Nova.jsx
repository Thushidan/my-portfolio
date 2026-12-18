import { AnimatePresence, LayoutGroup, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { TOUR } from '../../data/tour'
import { useNovaEvent } from '../../lib/novaEvents'
import GuideDock from './GuideDock'
import IntroScene from './IntroScene'

const SEEN_KEY = 'tp-nova-intro-seen'

function hasSeenIntro() {
  try {
    return localStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function markIntroSeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1')
  } catch {
    // Private browsing can block storage; the intro will just show again next time.
  }
}

// Runs the whole guide: intro on the first visit, the guided tour, and the docked bot.
export default function Nova() {
  const reduce = useReducedMotion()
  const [stage, setStage] = useState(() => (hasSeenIntro() ? 'idle' : 'intro'))
  const [step, setStep] = useState(0)

  const startTour = useCallback((at = 0) => {
    markIntroSeen()
    setStep(at)
    setStage('tour')
  }, [])

  const dismiss = useCallback(() => {
    markIntroSeen()
    setStage('idle')
  }, [])

  const goToStep = useCallback((index) => setStep(Math.max(0, Math.min(TOUR.length - 1, index))), [])

  // The terminal's `tour` command summons Nova.
  useNovaEvent('start-tour', () => startTour(0))

  // While the intro is open, the page behind it can't be scrolled or focused.
  useEffect(() => {
    const page = document.getElementById('page')
    const locked = stage === 'intro'
    if (page) page.inert = locked
    document.documentElement.style.overflow = locked ? 'hidden' : ''
    return () => {
      if (page) page.inert = false
      document.documentElement.style.overflow = ''
    }
  }, [stage])

  // During the tour: scroll to the current section and spotlight it.
  useEffect(() => {
    if (stage !== 'tour') return
    const { id } = TOUR[step]
    const section = document.getElementById(id)
    const behavior = reduce ? 'auto' : 'smooth'
    if (id === 'top') window.scrollTo({ top: 0, behavior })
    else section?.scrollIntoView({ behavior, block: 'start' })
    document.body.dataset.tour = 'on'
    section?.setAttribute('data-tour-active', '')
    return () => {
      section?.removeAttribute('data-tour-active')
      delete document.body.dataset.tour
    }
  }, [stage, step, reduce])

  return (
    <LayoutGroup>
      <AnimatePresence>
        {stage === 'intro' && <IntroScene key="intro" onStart={() => startTour(0)} onSkip={dismiss} />}
      </AnimatePresence>
      {stage !== 'intro' && (
        <GuideDock
          touring={stage === 'tour'}
          step={step}
          onStep={goToStep}
          onEnd={dismiss}
          onStartTour={startTour}
          onReplayIntro={() => setStage('intro')}
        />
      )}
    </LayoutGroup>
  )
}
