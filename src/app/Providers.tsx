import { MotionConfig } from 'framer-motion'
import { useEffect, useLayoutEffect, type ReactNode } from 'react'
import { useGameStore } from '../store/useGameStore'

export default function Providers({ children }: { children: ReactNode }) {
  const calm = useGameStore((state) => state.calmMode)

  // Saved progress is read after the first render, so the browser starts from the
  // same state as the prerendered HTML. Layout effects run before any page's
  // ordinary effects, so a page marking itself visited never gets overwritten.
  useLayoutEffect(() => {
    void useGameStore.persist.rehydrate()
    // index.html set data-intro before the first paint; keep it up to date.
    const sync = (seen: boolean) => document.documentElement.setAttribute('data-intro', seen ? 'seen' : 'new')
    sync(useGameStore.getState().introSeen)
    return useGameStore.subscribe((state, previous) => {
      if (state.introSeen !== previous.introSeen) sync(state.introSeen)
    })
  }, [])

  // Calm mode: CSS animations stop (see globals.css) and Framer Motion skips movement.
  useEffect(() => {
    document.documentElement.toggleAttribute('data-calm', calm)
  }, [calm])

  return <MotionConfig reducedMotion={calm ? 'always' : 'user'}>{children}</MotionConfig>
}
