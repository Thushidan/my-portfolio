import { useReducedMotion as useOsReducedMotion } from 'framer-motion'
import { useGameStore } from '../store/useGameStore'

// True when the visitor's OS asks for less motion, or they switched on Calm mode.
// Use this for everything Framer Motion's MotionConfig doesn't cover (GSAP, particles, 3D).
export function useReducedMotion(): boolean {
  const os = useOsReducedMotion()
  const calm = useGameStore((state) => state.calmMode)
  return Boolean(os) || calm
}
