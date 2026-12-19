import { ArrowRight, Volume2, VolumeX } from 'lucide-react'
import { Link } from 'react-router'
import { useGameStore } from '../../store/useGameStore'
import ShardTracker from './ShardTracker'

function SoundToggle() {
  const soundOn = useGameStore((state) => state.soundOn)
  const toggleSound = useGameStore((state) => state.toggleSound)
  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={soundOn}
      aria-label="Sound"
      title={soundOn ? 'Sound is on' : 'Sound is off'}
      className="pointer-events-auto grid size-11 place-items-center rounded-full border border-ash/25 bg-obsidian/85 text-bone backdrop-blur-md transition-colors hover:border-venom/60 hover:text-venom"
    >
      {soundOn ? <Volume2 className="size-5" aria-hidden /> : <VolumeX className="size-5" aria-hidden />}
    </button>
  )
}

function ShortcutButton() {
  return (
    <Link
      to="/quick"
      className="pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full border border-spectral/50 bg-obsidian/85 px-4 text-sm font-semibold whitespace-nowrap text-frost backdrop-blur-md transition-colors hover:border-frost hover:bg-abyss"
    >
      In a hurry?
      <ArrowRight className="hidden size-4 sm:block" aria-hidden />
    </Link>
  )
}

// Always-visible controls: shard tracker (top left), sound and the shortcut (top right).
export default function Hud() {
  return (
    <header
      data-hud
      className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between gap-3 p-3 sm:p-5"
    >
      <ShardTracker />
      <div className="flex items-center gap-2">
        <SoundToggle />
        <ShortcutButton />
      </div>
    </header>
  )
}
