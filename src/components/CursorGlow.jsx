import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'

const INTERACTIVE = 'a, button, input, [data-cursor]'

// An emerald glow and ring that trail the mouse. Only on devices with a precise pointer.
export default function CursorGlow() {
  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches,
  )
  const [hovering, setHovering] = useState(false)
  const x = useMotionValue(-600)
  const y = useMotionValue(-600)
  const glowX = useSpring(x, { stiffness: 90, damping: 20, mass: 0.6 })
  const glowY = useSpring(y, { stiffness: 90, damping: 20, mass: 0.6 })
  const ringX = useSpring(x, { stiffness: 500, damping: 35, mass: 0.3 })
  const ringY = useSpring(y, { stiffness: 500, damping: 35, mass: 0.3 })

  useEffect(() => {
    if (!enabled) return
    const move = (event) => {
      x.set(event.clientX)
      y.set(event.clientY)
    }
    const over = (event) => setHovering(Boolean(event.target.closest?.(INTERACTIVE)))
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-0 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(52_211_153/0.09),transparent_65%)]"
        style={{ x: glowX, y: glowY }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[120] -translate-x-1/2 -translate-y-1/2 rounded-full border border-emerald-300/70"
        style={{ x: ringX, y: ringY }}
        animate={{
          width: hovering ? 48 : 22,
          height: hovering ? 48 : 22,
          backgroundColor: hovering ? 'rgba(52, 211, 153, 0.12)' : 'rgba(52, 211, 153, 0)',
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      />
    </>
  )
}
