import { Bird, Check } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

// What the cauldron brews: a small, real, working component built from the three
// ingredients (the layout, the colour tokens and the type scale shown below it).
export default function BrewedCard({ focusOnMount = false }: { focusOnMount?: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [alerts, setAlerts] = useState(true)
  const [sent, setSent] = useState(0)
  const headingId = useId()
  const switchLabel = useId()

  // The card appears once per brew, so this runs when it mounts.
  useEffect(() => {
    if (focusOnMount) heading.current?.focus()
  }, [focusOnMount])

  return (
    <article
      aria-labelledby={headingId}
      className="rounded-2xl border border-spectral/40 bg-crypt p-5 shadow-[0_0_40px_rgb(59_164_255/0.18)]"
    >
      <p className="text-xs font-semibold tracking-[0.2em] text-frost uppercase">Brewed component</p>
      <h3
        id={headingId}
        ref={heading}
        tabIndex={-1}
        className="mt-1 text-2xl font-bold text-bone outline-none"
      >
        Owl Post alerts
      </h3>
      <p className="mt-1 text-bone">A glowing note whenever a new letter lands.</p>

      <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-obsidian px-4 py-2">
        <span id={switchLabel} className="font-semibold text-bone">
          Alerts
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={alerts}
          aria-labelledby={switchLabel}
          onClick={() => setAlerts(!alerts)}
          className="grid min-h-11 place-items-center"
        >
          <span
            aria-hidden
            className={`relative block h-6 w-11 rounded-full border transition-colors ${alerts ? 'border-venom bg-moss' : 'border-ash/50 bg-void'}`}
          >
            <span
              className={`absolute top-[2px] size-[18px] rounded-full transition-[left] ${alerts ? 'left-[22px] bg-venom' : 'left-[2px] bg-ash'}`}
            />
          </span>
        </button>
      </div>

      <button
        type="button"
        disabled={!alerts}
        onClick={() => setSent((count) => count + 1)}
        className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-venom px-5 font-bold text-void shadow-[0_0_24px_rgb(43_228_127/0.35)] transition-[background-color,box-shadow] hover:bg-toxic disabled:cursor-not-allowed disabled:bg-ash/40 disabled:text-bone disabled:shadow-none"
      >
        <Bird className="size-5" aria-hidden />
        Send a test owl
      </button>
      <p aria-live="polite" className="mt-2 min-h-6 text-sm text-bone">
        {!alerts ? (
          'Alerts are off.'
        ) : sent ? (
          <span className="inline-flex items-center gap-1.5 text-toxic">
            <Check className="size-4" aria-hidden /> Test owl sent ({sent})
          </span>
        ) : (
          'Ready when you are.'
        )}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-ash/20 pt-4 text-xs text-ash">
        <div>
          <p className="mb-1.5">Colour tokens</p>
          <div className="flex gap-1.5">
            {[
              ['venom', '#2BE47F'],
              ['spectral', '#3BA4FF'],
              ['frost', '#9ED8FF'],
            ].map(([name, hex]) => (
              <span
                key={name}
                title={name}
                className="size-6 rounded-md border border-white/10"
                style={{ background: hex }}
              />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-1.5">Type scale</p>
          <p className="flex items-baseline gap-2 font-display text-bone">
            <span className="text-sm">Aa</span>
            <span className="text-lg">Aa</span>
            <span className="text-2xl">Aa</span>
          </p>
        </div>
      </div>
    </article>
  )
}
