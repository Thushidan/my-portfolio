import { Flame } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { audit, type Badge, type Report } from './audit'

const BADGE_STYLE: Record<Badge['kind'], (ok: boolean) => string> = {
  heading: (ok) => (ok ? 'bg-spectral text-void' : 'bg-hex text-white'),
  contrast: (ok) => (ok ? 'border border-venom/70 bg-void/90 text-toxic' : 'bg-hex text-white'),
  graphic: (ok) => (ok ? 'bg-frost text-void' : 'bg-hex text-white'),
  focus: () => 'size-6 justify-center rounded-full bg-venom p-0 text-void',
}

// The badges, laid over the page itself (in page coordinates, so they scroll with it).
function Overlay({ badges }: { badges: Badge[] }) {
  return createPortal(
    <div aria-hidden className="pointer-events-none absolute top-0 left-0 z-30 print:hidden">
      {badges.map((badge, i) => (
        <span
          key={i}
          className={`absolute flex items-center rounded-md px-1.5 py-0.5 font-sans text-[11px] leading-none font-bold whitespace-nowrap shadow-[0_2px_10px_rgb(0_0_0/0.6)] ${BADGE_STYLE[badge.kind](badge.ok)}`}
          style={{ left: badge.x, top: badge.y }}
        >
          {badge.text}
          {badge.kind === 'contrast' && !badge.ok && ' ✗'}
        </span>
      ))}
    </div>,
    document.body,
  )
}

function Summary({ report }: { report: Report }) {
  const counts = [1, 2, 3, 4, 5, 6]
    .map((level) => [level, report.headings.filter((h) => h.level === level).length] as const)
    .filter(([, n]) => n > 0)
    .map(([level, n]) => `${n} h${level}`)
    .join(', ')
  const { contrast, graphics } = report

  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl bg-crypt p-4">
        <dt className="font-semibold text-frost">Headings</dt>
        <dd className="mt-1 text-bone">
          {counts}. {report.skippedLevel ? 'A level is skipped somewhere.' : 'In order, no levels skipped.'}
        </dd>
      </div>
      <div className="rounded-xl bg-crypt p-4">
        <dt className="font-semibold text-frost">Text contrast</dt>
        <dd className="mt-1 text-bone">
          {contrast.checked} checks;{' '}
          {contrast.failed
            ? `${contrast.failed} below WCAG AA.`
            : `all pass WCAG AA (lowest ${contrast.lowest.toFixed(1)}:1).`}
        </dd>
      </div>
      <div className="rounded-xl bg-crypt p-4">
        <dt className="font-semibold text-frost">Images and graphics</dt>
        <dd className="mt-1 text-bone">
          {graphics.total} found: {graphics.described} described, {graphics.decorative} decorative (hidden
          from screen readers), {graphics.missing} missing alt text.
        </dd>
      </div>
      <div className="rounded-xl bg-crypt p-4">
        <dt className="font-semibold text-frost">Focus order</dt>
        <dd className="mt-1 text-bone">
          {report.focusStops} stops through this page&apos;s content, in reading order. The whole sky is one
          stop: arrow keys move between stars.
        </dd>
      </div>
    </dl>
  )
}

// "Light the WAVE lantern": overlays the checks an accessibility audit makes
// (contrast ratios, heading levels, alt text, focus order) on this very page,
// measured live, plus a written summary for everyone.
export default function A11yLantern() {
  const [lit, setLit] = useState(false)
  const [report, setReport] = useState<Report | null>(null)
  const labelId = useId()

  useEffect(() => {
    if (!lit) return
    const main = document.getElementById('main')
    if (!main) return
    let timer = 0
    const run = (delay: number) => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setReport(audit(main)), delay)
    }
    run(0)
    void document.fonts?.ready.then(() => run(0))
    const onResize = () => run(200)
    window.addEventListener('resize', onResize)
    // Re-measure when the page changes (a brewed component appears, a panel updates).
    const observer = new MutationObserver(() => run(350))
    observer.observe(main, { childList: true, subtree: true, characterData: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('resize', onResize)
      observer.disconnect()
    }
  }, [lit])

  const shown = lit ? report : null

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          role="switch"
          aria-checked={lit}
          aria-labelledby={labelId}
          onClick={() => setLit(!lit)}
          className={`inline-flex min-h-14 items-center gap-3 rounded-full border py-2 pr-6 pl-2 transition-[border-color,box-shadow,background-color] ${
            lit
              ? 'border-venom bg-moss shadow-[0_0_40px_rgb(43_228_127/0.4)]'
              : 'border-ash/40 bg-crypt hover:border-venom/60'
          }`}
        >
          <span
            aria-hidden
            className={`grid size-10 place-items-center rounded-full transition-colors ${lit ? 'bg-venom text-void' : 'bg-obsidian text-ash'}`}
          >
            <Flame className="size-5" />
          </span>
          <span id={labelId} className="font-display font-bold text-bone">
            Light the WAVE lantern
          </span>
        </button>
        <p className="text-sm text-ash">
          {lit ? 'Lantern lit: badges mark the page above.' : 'The lantern is dark.'}
        </p>
      </div>

      <div aria-live="polite" className="mt-6">
        {shown && (
          <>
            <h3 className="sr-only">Lantern report</h3>
            <Summary report={shown} />
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-ash">
              <span>
                <span className="rounded bg-spectral px-1 font-bold text-void">H2</span> heading level
              </span>
              <span>
                <span className="rounded border border-venom/70 px-1 font-bold text-toxic">7.4:1</span>{' '}
                contrast ratio
              </span>
              <span>
                <span className="rounded bg-frost px-1 font-bold text-void">alt</span> image text
              </span>
              <span>
                <span className="rounded-full bg-venom px-1.5 font-bold text-void">3</span> focus order
              </span>
            </p>
          </>
        )}
      </div>
      {shown && <Overlay badges={shown.badges} />}
    </div>
  )
}
