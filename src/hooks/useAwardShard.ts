import { pages, REALM_IDS, type RealmId } from '../data/realms'
import { selectShardCount, useGameStore } from '../store/useGameStore'
import { useFx } from '../store/useFx'
import { useReducedMotion } from './useReducedMotion'
import { useSound } from './useSound'

// Awards a realm's rune shard once: a toast, a little fanfare, the shard flying
// from where it was earned (the element passed in) to the tracker, and Lumen
// celebrating. Returns false if the shard had already been found.
export function useAwardShard() {
  const reduce = useReducedMotion()
  const sound = useSound()

  return (realm: RealmId, from?: Element | null) => {
    if (useGameStore.getState().shards[realm]) return false
    useGameStore.getState().awardShard(realm)

    const count = selectShardCount(useGameStore.getState())
    const left = REALM_IDS.length - count
    const fx = useFx.getState()
    fx.toast({
      title: `Rune shard found! (${count}/${REALM_IDS.length})`,
      body:
        left === 0
          ? 'All four shards are yours. The Scroll of Records awaits at the Owl Post.'
          : `The ${pages[realm].name} shard. ${left} more to find.`,
    })
    if (!reduce) {
      const rect = from?.getBoundingClientRect()
      fx.fly(
        realm,
        rect
          ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
          : { x: window.innerWidth / 2, y: window.innerHeight / 2 },
      )
    }
    fx.celebrate()
    ;[0, 2, 4, 7].forEach((step, i) => window.setTimeout(() => sound.chime(step + 2), i * 110))
    return true
  }
}
