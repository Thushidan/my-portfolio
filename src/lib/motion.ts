import type { Variants } from 'framer-motion'

export const EASE = [0.16, 1, 0.3, 1] as const // expo out: fast start, long settle
export const CURTAIN = [0.76, 0, 0.24, 1] as const // slow in, slow out

/** A parent that reveals its children one after another. */
export const stagger = (delay = 0, step = 0.08): Variants => ({
  hidden: {},
  show: { transition: { delayChildren: delay, staggerChildren: step } },
  exit: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
})

/** A line of text rising out of a mask (wrap it in an overflow-hidden span). */
export const rise: Variants = {
  hidden: { y: '115%', rotate: 2 },
  show: { y: '0%', rotate: 0, transition: { duration: 1, ease: EASE } },
  exit: { y: '-110%', transition: { duration: 0.4, ease: CURTAIN } },
}

/** Fades up out of a slight blur. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: EASE } },
  exit: { opacity: 0, y: -16, filter: 'blur(6px)', transition: { duration: 0.3 } },
}

/** Grows in from a little smaller, for cards and panels. */
export const pop: Variants = {
  hidden: { opacity: 0, scale: 0.92, y: 30 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 1, ease: EASE } },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.3 } },
}

/** A line drawn from one end to the other. */
export const draw: Variants = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 1.2, ease: EASE } },
  exit: { scaleX: 0, transition: { duration: 0.3 } },
}
