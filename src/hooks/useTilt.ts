import { useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import type { PointerEvent } from 'react'

/** Tilts an element towards the mouse in 3D. Spread `style` and the handlers onto a motion element. */
export function useTilt(strength = 8) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 220, damping: 22 })
  const springY = useSpring(y, { stiffness: 220, damping: 22 })
  const rotateY = useTransform(springX, (v) => v * strength)
  const rotateX = useTransform(springY, (v) => v * -strength)

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reduce || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    x.set(((event.clientX - box.left) / box.width) * 2 - 1)
    y.set(((event.clientY - box.top) / box.height) * 2 - 1)
  }
  const onPointerLeave = () => {
    x.set(0)
    y.set(0)
  }

  return { style: { rotateX, rotateY, transformPerspective: 900 }, onPointerMove, onPointerLeave }
}
