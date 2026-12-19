import { motion } from 'framer-motion'
import { pages, REALM_IDS, type RealmId } from '../../data/realms'
import { selectShardCount, useGameStore } from '../../store/useGameStore'
import { useFx } from '../../store/useFx'
import RuneGlyph, { type RuneName } from '../ui/RuneGlyph'

const SHARD_RUNES: Record<RealmId, RuneName> = {
  forge: 'weave',
  road: 'tide',
  vault: 'vault',
  post: 'spark',
}

function Shard({ found, rune, realm }: { found: boolean; rune: RuneName; realm: RealmId }) {
  return (
    <motion.span
      aria-hidden
      data-shard-slot={realm}
      initial={false}
      animate={found ? { scale: [1, 1.4, 1] } : { scale: 1 }}
      transition={{ duration: 0.6 }}
      className={`grid size-6 rotate-45 place-items-center rounded-md border sm:size-7 ${
        found ? 'glow-venom border-venom bg-moss' : 'border-ash/40 bg-crypt'
      }`}
    >
      <RuneGlyph
        rune={rune}
        className={`size-3.5 -rotate-45 sm:size-4 ${found ? 'text-toxic' : 'text-ash/60'}`}
      />
    </motion.span>
  )
}

// Four shard slots, one per realm. Each fills when that realm's activity is completed.
export default function ShardTracker() {
  const shards = useGameStore((state) => state.shards)
  const count = useGameStore(selectShardCount)
  // A shard still flying in lights its slot when it lands.
  const arriving = useFx((state) => state.flight?.realm)

  return (
    <div
      role="group"
      aria-label={`Rune shards: ${count} of ${REALM_IDS.length} found`}
      className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-ash/25 bg-obsidian/85 py-2.5 pr-3.5 pl-3 backdrop-blur-md sm:gap-3 sm:py-2 sm:pr-4"
    >
      <ul className="flex items-center gap-2.5">
        {REALM_IDS.map((realm) => (
          <li key={realm} title={`${pages[realm].name}: ${shards[realm] ? 'shard found' : 'not found yet'}`}>
            <Shard found={shards[realm] && arriving !== realm} rune={SHARD_RUNES[realm]} realm={realm} />
            <span className="sr-only">
              {pages[realm].name}: {shards[realm] ? 'found' : 'not found yet'}
            </span>
          </li>
        ))}
      </ul>
      <span aria-hidden className="font-display text-sm font-bold text-bone">
        {count}/{REALM_IDS.length}
      </span>
    </div>
  )
}
