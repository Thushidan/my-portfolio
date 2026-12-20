import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useNav } from '../app/context'
import { EASE } from '../lib/motion'

// Columns at the frame edges and thirds; rows under the header, at the two
// guides (--row-mid, --row-low) and above the bottom bar. A small cross marks every meeting point.
const COLUMNS = ['0%', '33.333%', '66.666%', '100%']
const ROWS = ['var(--row-top)', 'var(--row-mid)', 'var(--row-low)', 'calc(100% - var(--row-bottom))']

export default function GridLines() {
  const { ready } = useNav()
  const state = ready ? 'show' : 'hidden'

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 left-5 right-5 z-10 md:left-10 md:right-10"
    >
      {COLUMNS.map((left, i) => (
        <motion.span
          key={left}
          className={`absolute inset-y-0 w-px origin-top bg-bone/[0.09] ${i === 1 || i === 2 ? 'hidden lg:block' : ''}`}
          style={{ left }}
          initial={{ scaleY: 0 }}
          animate={state === 'show' ? { scaleY: 1 } : { scaleY: 0 }}
          transition={{ duration: 1.6, ease: EASE, delay: 0.1 * i }}
        />
      ))}
      {ROWS.map((top, i) => (
        <motion.span
          key={top}
          className={`absolute -left-5 -right-5 h-px origin-left bg-bone/[0.09] md:-left-10 md:-right-10 ${i === 1 || i === 2 ? 'hidden lg:block' : ''}`}
          style={{ top }}
          initial={{ scaleX: 0 }}
          animate={state === 'show' ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: 1.6, ease: EASE, delay: 0.2 + 0.1 * i }}
        />
      ))}
      {ROWS.flatMap((top, row) =>
        COLUMNS.map((left, column) => (
          <motion.span
            key={`${row}-${column}`}
            className={`absolute -translate-x-1/2 -translate-y-1/2 text-bone/45 ${
              row === 1 || row === 2 || column === 1 || column === 2 ? 'hidden lg:block' : ''
            }`}
            style={{ top, left }}
            initial={{ opacity: 0, rotate: -90, scale: 0.4 }}
            animate={
              state === 'show' ? { opacity: 1, rotate: 0, scale: 1 } : { opacity: 0, rotate: -90, scale: 0.4 }
            }
            transition={{ duration: 0.9, ease: EASE, delay: 0.6 + 0.04 * (row * 4 + column) }}
          >
            <Plus className="size-3.5" strokeWidth={1.25} />
          </motion.span>
        )),
      )}
    </div>
  )
}
