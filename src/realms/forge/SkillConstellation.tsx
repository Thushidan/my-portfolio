import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { lazy, Suspense, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import SceneBoundary from '../../components/three/SceneBoundary'
import { kingdoms, type KingdomId } from '../../data/content'
import { allStars, arc, BEACONS, constellations, type SkillStar } from '../../data/skillMap'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useSceneSlot } from '../../hooks/useSceneSlot'

// The 3D sky: three.js and its friends load on their own, after the page is up.
const SkyScene = lazy(() => import('../../scene/forge/SkyScene'))

type Mode = 'wide' | 'tall'
type Point = readonly [number, number]

const kingdomById = Object.fromEntries(kingdoms.map((kingdom) => [kingdom.id, kingdom])) as Record<
  KingdomId,
  (typeof kingdoms)[number]
>

const pctX = ([x]: Point) => `${(((x + 1) / 2) * 100).toFixed(2)}%`
const pctY = ([, y]: Point) => `${(((1 - y) / 2) * 100).toFixed(2)}%`

// CSS variables for a point in both layouts: --t* on phones, --w* from md up.
function place(tall: Point, wide: Point): CSSProperties {
  return { '--tx': pctX(tall), '--ty': pctY(tall), '--wx': pctX(wide), '--wy': pctY(wide) } as CSSProperties
}
const PLACED = 'absolute left-(--tx) top-(--ty) md:left-(--wx) md:top-(--wy)'

function describe(star: SkillStar) {
  const group = constellations.find((item) => item.id === star.group)!
  const where = star.growing
    ? 'Still growing: he is learning this now.'
    : star.kingdoms.length
      ? `Used at ${star.kingdoms.map((id) => `${kingdomById[id].company} (${kingdomById[id].realm})`).join(', ')}.`
      : 'Part of his wider toolkit.'
  return `${group.label}, ${group.plain}. ${where}`
}

// Faint background stars for the painted sky.
const DUST = Array.from({ length: 46 }, (_, i) => {
  const x = (i * 61.7) % 100
  const y = (i * 29.3) % 100
  return `radial-gradient(1px 1px at ${x.toFixed(1)}% ${y.toFixed(1)}%, rgb(220 232 225 / ${i % 3 ? 0.35 : 0.7}), transparent)`
}).join(',')

// The painted sky: constellation lines and the active star's links. Shown until
// the 3D sky is ready, and instead of it where 3D can't run.
function SkyLines({ mode, active }: { mode: Mode; active?: SkillStar }) {
  return (
    <svg
      viewBox="-1 -1 2 2"
      preserveAspectRatio="none"
      aria-hidden
      className={`absolute inset-0 size-full ${mode === 'wide' ? 'hidden md:block' : 'md:hidden'}`}
    >
      {constellations.map((group) => (
        <polyline
          key={group.id}
          points={group.stars.map((star) => `${star[mode][0]},${-star[mode][1]}`).join(' ')}
          fill="none"
          stroke={group.tint}
          strokeOpacity={active?.group === group.id ? 0.75 : 0.3}
          strokeWidth="1.2"
          strokeDasharray={group.growing ? '4 5' : undefined}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {active?.kingdoms.map((id) => {
        const [a, c, b] = arc(active[mode], BEACONS[id][mode])
        return (
          <motion.path
            key={`${active.id}-${id}`}
            d={`M${a[0]},${-a[1]} Q${c[0]},${-c[1]} ${b[0]},${-b[1]}`}
            fill="none"
            stroke={kingdomById[id].accent}
            strokeWidth="1.6"
            strokeOpacity="0.85"
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        )
      })}
    </svg>
  )
}

// Where to put the tooltip so it stays inside the sky: below stars near the
// top, and leaning inwards near the sides.
function tipClasses([x, y]: Point) {
  const vertical = y > 0.55 ? 'translate-y-7' : '-translate-y-[calc(100%+1.75rem)]'
  const horizontal =
    x < -0.55 ? '-translate-x-5' : x > 0.55 ? '-translate-x-[calc(100%-1.25rem)]' : '-translate-x-1/2'
  return `${vertical} ${horizontal}`
}

function Tooltip({ star, mode }: { star: SkillStar; mode: Mode }) {
  const point = star[mode]
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute z-10 rounded-lg border border-venom/40 bg-obsidian/95 px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-bone shadow-[0_0_24px_rgb(43_228_127/0.25)] ${tipClasses(point)} ${mode === 'wide' ? 'hidden md:block' : 'md:hidden'}`}
      style={{ left: pctX(point), top: pctY(point) }}
    >
      {star.name}
      {star.growing && <span className="ml-1.5 text-frost">still growing ✦</span>}
    </span>
  )
}

function Details({ star }: { star?: SkillStar }) {
  if (!star) {
    return (
      <>
        <h3 className="text-xl font-bold text-bone">Read the stars</h3>
        <p className="mt-2 text-ash">
          Hover, tap or tab to a star (then use the arrow keys) to see where he used that skill.
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          {constellations.map((group) => (
            <li key={group.id} className="flex items-baseline gap-2.5">
              <span
                aria-hidden
                className="size-2.5 shrink-0 translate-y-[-1px] rounded-full"
                style={{ background: group.tint, boxShadow: `0 0 8px ${group.tint}` }}
              />
              <span>
                <span className="font-semibold text-bone">{group.label}</span>
                <span className="text-ash">
                  {' '}
                  · {group.plain} · {group.stars.length}
                  {group.growing && ' · still growing ✦'}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </>
    )
  }

  const group = constellations.find((item) => item.id === star.group)!
  return (
    <>
      <p className="text-sm font-semibold" style={{ color: group.tint }}>
        {group.label} <span className="font-normal text-ash">· {group.plain}</span>
      </p>
      <h3 className="mt-1 text-2xl font-bold text-bone">{star.name}</h3>
      {star.growing ? (
        <p className="mt-3 text-bone">
          <span className="text-frost">Still growing ✦</span> He is learning this now, one spell at a time.
        </p>
      ) : star.kingdoms.length ? (
        <>
          <p className="mt-3 text-sm text-ash">Used in</p>
          <ul className="mt-2 space-y-3">
            {star.kingdoms.map((id) => {
              const kingdom = kingdomById[id]
              return (
                <li key={id} className="flex gap-3">
                  <span
                    aria-hidden
                    className="mt-1.5 size-2.5 shrink-0 rounded-full"
                    style={{ background: kingdom.accent, boxShadow: `0 0 8px ${kingdom.accent}` }}
                  />
                  <span>
                    <span className="block font-semibold text-bone">{kingdom.realm}</span>
                    <span className="block text-sm text-ash">
                      {kingdom.role} · {kingdom.company} · {kingdom.period}
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
        </>
      ) : (
        <p className="mt-3 text-bone">Part of his wider toolkit, beyond the four kingdoms on the road.</p>
      )}
    </>
  )
}

// Skills as constellations. Each star is a real button: hover, tap or focus it
// to light its links to the kingdoms (jobs) where the skill was used. One Tab
// stop for the whole sky; arrow keys move from star to star.
export default function SkillConstellation() {
  const reduce = useReducedMotion()
  const sky = useRef<HTMLDivElement>(null)
  const slot = useSceneSlot(sky)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const [hovered, setHovered] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const [pinned, setPinned] = useState<string | null>(null)
  const [tabStop, setTabStop] = useState(0)
  const hintId = useId()
  const descId = useId()

  const activeId = hovered ?? focused ?? pinned
  const active = allStars.find((star) => star.id === activeId)
  const lit = new Set(active?.kingdoms)

  const move = (index: number) => buttons.current[(index + allStars.length) % allStars.length]?.focus()

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const to = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: allStars.length - 1,
    }[event.key]
    if (to !== undefined) {
      event.preventDefault()
      move(to)
    } else if (event.key === 'Escape') setPinned(null)
  }

  const shown = slot.ready ? 'opacity-0' : 'opacity-100'

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div
        ref={sky}
        className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-ash/15 bg-[linear-gradient(#020406,#071a33_70%,#0c2a22)] md:aspect-[16/10]"
      >
        {/* Painted sky */}
        <div
          aria-hidden
          className={`absolute inset-0 transition-opacity duration-700 ${shown}`}
          style={{ backgroundImage: DUST }}
        />
        <div className={`transition-opacity duration-700 ${shown}`}>
          <SkyLines mode="tall" active={active} />
          <SkyLines mode="wide" active={active} />
        </div>

        {/* The 3D sky fades in over it */}
        {slot.load && (
          <div
            aria-hidden
            className={`absolute inset-0 transition-opacity duration-700 ${slot.ready ? 'opacity-100' : 'opacity-0'}`}
          >
            <SceneBoundary onError={slot.setFailed}>
              <Suspense fallback={null}>
                <SkyScene
                  activeId={activeId}
                  running={slot.running}
                  calm={reduce}
                  mobile={slot.mobile}
                  onReady={() => slot.setReady(true)}
                  onFailed={slot.setFailed}
                />
              </Suspense>
            </SceneBoundary>
          </div>
        )}

        {/* Constellation names (wide sky) */}
        {constellations.map((group) => (
          <span
            key={group.id}
            aria-hidden
            className="pointer-events-none absolute hidden -translate-x-1/2 -translate-y-1/2 font-display text-xs font-bold tracking-[0.18em] whitespace-nowrap uppercase opacity-80 md:block"
            style={{ left: pctX(group.labelAt), top: pctY(group.labelAt), color: group.tint }}
          >
            {group.label}
          </span>
        ))}

        {/* Kingdom beacons */}
        {kingdoms.map((kingdom) => {
          const beacon = BEACONS[kingdom.id]
          const on = lit.has(kingdom.id)
          return (
            <span
              key={kingdom.id}
              aria-hidden
              className={`${PLACED} pointer-events-none flex -translate-x-1/2 -translate-y-2 flex-col items-center gap-1.5`}
              style={place(beacon.tall, beacon.wide)}
            >
              <span
                className={`size-4 rounded-full transition-[opacity,transform] duration-300 ${shown} ${on ? 'scale-125' : ''}`}
                style={{ background: kingdom.accent, boxShadow: `0 0 ${on ? 26 : 12}px ${kingdom.accent}` }}
              />
              <span
                className={`text-xs font-semibold transition-colors ${on ? 'text-bone' : 'text-ash'}`}
                style={on ? { textShadow: `0 0 12px ${kingdom.accent}` } : undefined}
              >
                {beacon.short}
              </span>
            </span>
          )
        })}

        {/* The stars themselves: one button each */}
        <p id={hintId} className="sr-only">
          {allStars.length} stars, one per skill. Use the arrow keys to move between them.
        </p>
        <div role="group" aria-label="Skill constellation" aria-describedby={hintId}>
          {constellations.map((group) => (
            <div key={group.id} role="group" aria-label={`${group.label} (${group.plain})`}>
              {group.stars.map((star) => {
                const index = allStars.indexOf(star)
                const on = star.id === activeId
                return (
                  <button
                    key={star.id}
                    ref={(element) => {
                      buttons.current[index] = element
                    }}
                    type="button"
                    tabIndex={index === tabStop ? 0 : -1}
                    aria-describedby={`${descId}-${star.id}`}
                    onFocus={() => {
                      setFocused(star.id)
                      setTabStop(index)
                    }}
                    onBlur={() => setFocused(null)}
                    onPointerEnter={() => setHovered(star.id)}
                    onPointerLeave={() => setHovered(null)}
                    onClick={() => setPinned((current) => (current === star.id ? null : star.id))}
                    onKeyDown={(event) => onKeyDown(event, index)}
                    className={`${PLACED} grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full`}
                    style={place(star.tall, star.wide)}
                  >
                    <span className="sr-only">{star.name}</span>
                    <span
                      aria-hidden
                      className={`rounded-full bg-bone transition-[transform,opacity] duration-300 ${shown} ${on ? 'size-3 scale-125' : star.growing ? 'size-2 animate-rune-pulse' : 'size-2.5'}`}
                      style={{ boxShadow: `0 0 ${on ? 18 : 10}px ${star.growing ? '#3BA4FF' : group.tint}` }}
                    />
                    <span id={`${descId}-${star.id}`} hidden>
                      {describe(star)}
                    </span>
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        {active && (
          <>
            <Tooltip star={active} mode="tall" />
            <Tooltip star={active} mode="wide" />
          </>
        )}
      </div>

      <aside
        aria-label="Star details"
        className="grimoire-border flex min-h-[22rem] flex-col rounded-2xl p-5 sm:p-6"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active?.id ?? 'legend'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="flex-1"
          >
            <Details star={active} />
          </motion.div>
        </AnimatePresence>
        <Link
          to="/road"
          className="mt-5 inline-flex min-h-11 items-center gap-2 self-start font-semibold text-frost underline-offset-4 hover:text-bone hover:underline"
        >
          Walk the Kingdom Road
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </aside>
    </div>
  )
}
