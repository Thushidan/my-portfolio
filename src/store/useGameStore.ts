import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { REALM_IDS, type RealmId } from '../data/realms'

type RealmFlags = Record<RealmId, boolean>

export type GameState = {
  introSeen: boolean
  visited: RealmFlags
  shards: RealmFlags
  soundOn: boolean
  calmMode: boolean
  setIntroSeen(seen: boolean): void
  markVisited(realm: RealmId): void
  awardShard(realm: RealmId): void
  toggleSound(): void
  setCalmMode(on: boolean): void
  resetJourney(): void
}

const noRealms = (): RealmFlags => ({ forge: false, road: false, vault: false, post: false })

// localStorage can throw (private browsing, full quota, blocked cookies).
// Fall back to memory so the site keeps working; progress just won't persist.
const memory = new Map<string, string>()
const safeStorage: StateStorage = {
  getItem(key) {
    try {
      return localStorage.getItem(key)
    } catch {
      return memory.get(key) ?? null
    }
  },
  setItem(key, value) {
    try {
      localStorage.setItem(key, value)
    } catch {
      memory.set(key, value)
    }
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key)
    } catch {
      memory.delete(key)
    }
  },
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      introSeen: false,
      visited: noRealms(),
      shards: noRealms(),
      soundOn: false,
      calmMode: false,
      setIntroSeen: (introSeen) => set({ introSeen }),
      markVisited: (realm) =>
        set((state) => (state.visited[realm] ? state : { visited: { ...state.visited, [realm]: true } })),
      awardShard: (realm) =>
        set((state) => (state.shards[realm] ? state : { shards: { ...state.shards, [realm]: true } })),
      toggleSound: () => set((state) => ({ soundOn: !state.soundOn })),
      setCalmMode: (calmMode) => set({ calmMode }),
      resetJourney: () => set({ introSeen: false, visited: noRealms(), shards: noRealms() }),
    }),
    {
      name: 'realm-of-thushidan',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      // Read in Providers after the first render, so it matches the prerendered HTML.
      skipHydration: true,
      partialize: ({ introSeen, visited, shards, soundOn, calmMode }) => ({
        introSeen,
        visited,
        shards,
        soundOn,
        calmMode,
      }),
    },
  ),
)

export const selectShardCount = (state: GameState) => REALM_IDS.filter((realm) => state.shards[realm]).length
