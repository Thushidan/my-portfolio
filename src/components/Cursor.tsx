import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useMedia } from '../hooks/useMedia'

// A small ember dot with a trailing ring. The ring swells over anything
// clickable and shows a word (data-cursor="Drag") where one helps.
// Only for a mouse or trackpad, and never when motion is reduced.
export default function Cursor() {
  const fine = useMedia('(pointer: fine)')
  const reduce = useReducedMotion()
  const enabled = fine && !reduce
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ringX = useSpring(x, { stiffness: 260, damping: 26, mass: 0.6 })
  const ringY = useSpring(y, { stiffness: 260, damping: 26, mass: 0.6 })
  const [hover, setHover] = useState(false)
  const [label, setLabel] = useState('')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-cursor')
    const move = (event: PointerEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)
      setVisible(true)
    }
    const over = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest('a, button, [data-cursor]')
      setHover(Boolean(target))
      setLabel(target?.getAttribute('data-cursor') ?? '')
    }
    const leave = () => setVisible(false)
    window.addEventListener('pointermove', move)
    document.addEventListener('pointerover', over)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[70]">
      <motion.div
        className="absolute top-0 left-0 grid place-items-center rounded-full border border-ember/70"
        style={{ x: ringX, y: ringY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: label ? 84 : hover ? 56 : 34,
          height: label ? 84 : hover ? 56 : 34,
          opacity: visible ? 1 : 0,
          backgroundColor: label ? 'rgb(255 90 31 / 1)' : 'rgb(255 90 31 / 0)',
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      >
        <AnimatePresence>
          {label && (
            <motion.span
              key={label}
              className="label text-[0.65rem] text-ink"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
      <motion.div
        className="absolute top-0 left-0 size-1.5 rounded-full bg-ember"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }}
        animate={{ opacity: visible && !label ? 1 : 0, scale: hover ? 0 : 1 }}
      />
    </div>
  )
}
