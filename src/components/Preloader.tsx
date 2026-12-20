import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'
import { owner } from '../data/content'
import { CURTAIN, EASE } from '../lib/motion'

type Props = {
  /** The curtain starts to lift: the page can begin its entrance underneath. */
  onLift(): void
  /** The curtain is gone. */
  onDone(): void
}

// A short intro: the name rises, a counter runs to 100, then the curtain lifts.
export default function Preloader({ onLift, onDone }: Props) {
  const count = useMotionValue(0)
  const shown = useTransform(count, (v) => String(Math.round(v)).padStart(3, '0'))
  const bar = useTransform(count, (v) => v / 100)
  const [lifting, setLifting] = useState(false)

  useEffect(() => {
    const controls = animate(count, 100, {
      duration: 1.6,
      ease: [0.65, 0, 0.35, 1],
      delay: 0.2,
      onComplete: () => setLifting(true),
    })
    return () => controls.stop()
  }, [count])

  useEffect(() => {
    if (lifting) onLift()
  }, [lifting, onLift])

  return (
    <motion.div
      aria-hidden
      className="absolute inset-0 z-[60] flex flex-col justify-between bg-ink p-5 md:p-10"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={lifting ? { clipPath: 'inset(0% 0% 100% 0%)' } : undefined}
      transition={{ duration: 1, ease: CURTAIN }}
      onAnimationComplete={() => lifting && onDone()}
    >
      <p className="label text-smoke">Portfolio ©2026</p>

      <div className="overflow-hidden">
        <motion.p
          className="display text-[clamp(3rem,13vw,13rem)] text-bone"
          initial={{ y: '100%' }}
          animate={{ y: lifting ? '-100%' : '0%' }}
          transition={{ duration: lifting ? 0.7 : 1.1, ease: lifting ? CURTAIN : EASE }}
        >
          {owner.first}
        </motion.p>
      </div>

      <div>
        <div className="flex items-end justify-between">
          <p className="label max-w-[16rem] text-smoke">{owner.roles}</p>
          <motion.p className="display text-[clamp(3rem,9vw,8rem)] text-ember tabular-nums">{shown}</motion.p>
        </div>
        <motion.div className="mt-4 h-px origin-left bg-ember" style={{ scaleX: bar }} />
      </div>
    </motion.div>
  )
}
