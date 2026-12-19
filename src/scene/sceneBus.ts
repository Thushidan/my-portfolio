import type { Object3D } from 'three'
import { create } from 'zustand'

// Shared between the page (DOM) and the 3D world, which loads separately.
// Nothing here imports three.js, so the page can use it without the 3D bundle.

export type Phase = 'portal' | 'opening' | 'camp'

// The Wanderer's states (names kept from the brief so a modelled character can
// replace the built-in one later without touching the page).
export type LumenState = 'idle' | 'talk' | 'point' | 'wave' | 'celebrate'

type SceneState = {
  phase: Phase
  /** The 3D world has drawn its first frames. */
  ready: boolean
  /** No WebGL (or it failed): the 2D art stays. */
  failed: boolean
  lumen: LumenState
  /** Lumen has finished walking in. */
  arrived: boolean
  setPhase(phase: Phase): void
  setReady(ready: boolean): void
  setFailed(): void
  setLumen(state: LumenState): void
  setArrived(arrived: boolean): void
}

export const useScene = create<SceneState>()((set) => ({
  phase: 'camp',
  ready: false,
  failed: false,
  lumen: 'idle',
  arrived: false,
  setPhase: (phase) => set({ phase }),
  setReady: (ready) => set({ ready }),
  setFailed: () => set({ failed: true, ready: false }),
  setLumen: (lumen) => set({ lumen }),
  setArrived: (arrived) => set({ arrived }),
}))

// Values that change every frame travel through this object, not React state.
// Screen points are fractions of the viewport (0–1).
export const live = {
  /** Portal charge, 0–1. */
  charge: 0,
  /** Camera flight through the arch, 0–1. */
  fly: 0,
  /** Where Lumen's lantern is on screen. */
  lantern: { x: 0.72, y: 0.55, visible: false },
  /** The dialogue choice under the pointer or keyboard focus, if any. */
  focus: null as HTMLElement | null,
  /** Pointer position, -1 to 1 from the centre (for a little camera parallax). */
  pointer: { x: 0, y: 0 },
  /** Asks the world for a new frame (needed in calm mode, which draws on demand). */
  redraw: () => {},
}

// 3D objects the camera needs to find (set by the world, read by the camera).
export const anchors = {
  lantern: null as Object3D | null,
}

export const CAMP_ORIGIN: [number, number, number] = [0, 0, -60]

// Names of the two sets' root groups, so the world can find them to warm their shaders.
export const PORTAL_SET = 'portal-set'
export const CAMP_SET = 'camp-set'
