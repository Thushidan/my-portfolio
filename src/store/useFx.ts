import { create } from 'zustand'
import type { RealmId } from '../data/realms'

export type Toast = { id: number; title: string; body?: string }

type Point = { x: number; y: number }

type FxState = {
  toasts: Toast[]
  /** A rune shard on its way from where it was earned to its slot in the tracker. */
  flight: { id: number; realm: RealmId; from: Point } | null
  /** Bumped whenever Lumen should celebrate (a shard was found). */
  cheer: number
  toast(toast: Omit<Toast, 'id'>): void
  dismiss(id: number): void
  fly(realm: RealmId, from: Point): void
  landed(): void
  celebrate(): void
}

let nextId = 1

// Short-lived effects shared across the page (not saved between visits).
export const useFx = create<FxState>()((set) => ({
  toasts: [],
  flight: null,
  cheer: 0,
  toast: (toast) => set((state) => ({ toasts: [...state.toasts, { ...toast, id: nextId++ }].slice(-3) })),
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
  fly: (realm, from) => set({ flight: { id: nextId++, realm, from } }),
  landed: () => set({ flight: null }),
  celebrate: () => set((state) => ({ cheer: state.cheer + 1 })),
}))
