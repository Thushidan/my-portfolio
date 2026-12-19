import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { owner } from '../../data/content'
import { usePerfReading } from '../../hooks/usePerfReading'
import { useGameStore } from '../../store/useGameStore'

const YEAR = new Date().getFullYear()

function CalmSwitch() {
  const calm = useGameStore((state) => state.calmMode)
  const setCalmMode = useGameStore((state) => state.setCalmMode)
  return (
    <button
      type="button"
      role="switch"
      aria-checked={calm}
      onClick={() => setCalmMode(!calm)}
      className="inline-flex min-h-11 items-center gap-3 rounded-full px-2 text-bone"
    >
      <span
        aria-hidden
        className={`relative h-6 w-11 rounded-full border transition-colors ${
          calm ? 'border-venom bg-moss' : 'border-ash/50 bg-crypt'
        }`}
      >
        <span
          className={`absolute top-[2px] size-[18px] rounded-full transition-[left] ${
            calm ? 'left-[22px] bg-venom' : 'left-[2px] bg-ash'
          }`}
        />
      </span>
      Calm mode
    </button>
  )
}

function ResetJourney() {
  const [confirming, setConfirming] = useState(false)
  const confirmRef = useRef<HTMLButtonElement>(null)
  const resetJourney = useGameStore((state) => state.resetJourney)
  const navigate = useNavigate()

  useEffect(() => {
    if (confirming) confirmRef.current?.focus()
  }, [confirming])

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="min-h-11 rounded-full px-2 text-bone underline decoration-ash/50 underline-offset-4 hover:text-venom"
      >
        Begin the journey again
      </button>
    )
  }

  return (
    <div role="group" aria-label="Confirm starting again" className="flex flex-wrap items-center gap-2">
      <span className="text-bone">Clear your shards and start over?</span>
      <button
        ref={confirmRef}
        type="button"
        onClick={() => {
          resetJourney()
          setConfirming(false)
          navigate('/')
        }}
        className="min-h-11 rounded-full bg-venom px-4 font-bold text-void"
      >
        Yes, begin again
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="min-h-11 rounded-full border border-ash/40 px-4 text-bone"
      >
        Cancel
      </button>
    </div>
  )
}

export default function SiteFooter({ plain = false }: { plain?: boolean }) {
  const seconds = usePerfReading()

  return (
    <footer data-hud className="relative border-t border-ash/15 bg-void/85">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 pt-8 pb-28 text-sm text-ash sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:pr-36 sm:pb-10 xl:pr-6">
        {/* The year comes from the build; the browser may disagree around New Year. */}
        <p suppressHydrationWarning>
          © {YEAR} {owner.name}
        </p>
        <p aria-live="off">
          Seer&apos;s reading:{' '}
          {seconds ? (
            <>
              this realm loaded in <span className="text-venom">{seconds}</span>
            </>
          ) : (
            'measuring…'
          )}
        </p>
        {!plain && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <CalmSwitch />
            <ResetJourney />
          </div>
        )}
      </div>
    </footer>
  )
}
