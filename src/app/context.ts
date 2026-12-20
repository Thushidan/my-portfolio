import type { MotionValue } from 'framer-motion'
import { createContext, useContext } from 'react'
import type { SectionId } from '../data/sections'

export type Nav = {
  section: SectionId
  /** The intro has finished: views may play their entrance. */
  ready: boolean
  /** Swap to another section (with the curtain transition). */
  go(id: SectionId, options?: { work?: number }): void
  next(): void
  prev(): void
  /** Which project the Work section shows (the home card can pick one). */
  workIndex: number
  setWorkIndex(index: number): void
  menuOpen: boolean
  setMenuOpen(open: boolean): void
}

export const NavContext = createContext<Nav | null>(null)

export function useNav() {
  const nav = useContext(NavContext)
  if (!nav) throw new Error('useNav must be used inside the app')
  return nav
}

/** The pointer's position over the page, from -1 to 1, smoothed. Drives parallax. */
export type Pointer = { x: MotionValue<number>; y: MotionValue<number> }

export const PointerContext = createContext<Pointer | null>(null)

export function usePointer() {
  const pointer = useContext(PointerContext)
  if (!pointer) throw new Error('usePointer must be used inside the app')
  return pointer
}
