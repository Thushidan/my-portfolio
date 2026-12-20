import { animate, motion, useAnimate } from 'framer-motion'
import { useImperativeHandle, useRef, useState, type Ref } from 'react'
import { pad, SECTION_IDS, sections, type SectionId } from '../data/sections'
import { snap } from '../lib/assets'
import { CURTAIN, EASE } from '../lib/motion'
import { seeded } from '../lib/random'

export type WipeHandle = {
  /** Sweep the curtain over the page: up from the bottom going forward, down from the top going back. */
  cover(target: SectionId, forward: boolean): Promise<void>
  /** Take the curtain away. `onOpen` runs when the new section should start playing in. */
  reveal(forward: boolean, onOpen: () => void): Promise<void>
}

const HIDDEN = 'inset(100% 0% 0% 0%)'
const CLOSED = 'inset(0% 0% 0% 0%)'
const SNAP_TARGET: SectionId = 'experience'
const BURN_SECONDS = 1.15

// Sparks thrown off by the snap: mostly up and away, a few falling.
const SPARKS = (() => {
  const random = seeded(31)
  return Array.from({ length: 34 }, () => {
    const angle = (-175 + random() * 200) * (Math.PI / 180)
    const reach = 70 + random() ** 0.7 * 340
    return {
      x: Math.cos(angle) * reach,
      y: Math.sin(angle) * reach - random() * 60,
      size: 2 + random() * 3.5,
      duration: 0.9 + random() * 0.9,
      delay: random() * 0.12,
      hot: random() > 0.45,
    }
  })
})()

/** The fingertips on screen, for the photo shown with object-fit: cover at this horizontal position. */
function snapPoint(box: DOMRect, positionX: number) {
  const ratio = snap.width / snap.height
  let width = box.width
  let height = box.height
  let left = 0
  let top = 0
  if (box.width / box.height < ratio) {
    width = box.height * ratio
    left = (box.width - width) * positionX
  } else {
    height = box.width / ratio
    top = (box.height - height) / 2
  }
  return { x: left + snap.point.x * width, y: top + snap.point.y * height }
}

/**
 * Burns a hole `hole`% of the way out from the point (from -16, none, to 116, all
 * gone), with a glowing edge. Written straight into the styles every frame
 * rather than through CSS variables, which some browsers don't repaint.
 */
function burn(curtain: HTMLElement, edge: HTMLElement, x: number, y: number, hole: number) {
  const at = `circle farthest-corner at ${x}px ${y}px`
  const mask = `radial-gradient(${at}, transparent ${hole}%, #000 ${hole + 16}%)`
  curtain.style.setProperty('mask-image', mask)
  curtain.style.setProperty('-webkit-mask-image', mask)
  edge.style.background = `radial-gradient(${at}, transparent ${hole - 2}%, rgb(255 106 40 / 0.8) ${hole + 4}%, rgb(226 58 28 / 0.35) ${hole + 9}%, transparent ${hole + 16}%)`
}

// The curtain that sweeps across between sections: a wall of ember smoke with
// the next section's name. Moving to Experience it carries the hooded snap
// photo instead: the fingers snap, and the photo burns away from them.
export default function Wipe({ ref }: { ref: Ref<WipeHandle> }) {
  const [scope, run] = useAnimate<HTMLDivElement>()
  const curtainRef = useRef<HTMLDivElement>(null)
  const edgeRef = useRef<HTMLDivElement>(null)
  const flareRef = useRef<HTMLSpanElement>(null)
  const current = useRef<SectionId | null>(null)
  const [target, setTarget] = useState<SectionId | null>(null)
  const [visit, setVisit] = useState(0) // replays the photo's push-in on each cover
  const [snapAt, setSnapAt] = useState<{ x: number; y: number; id: number } | null>(null)
  const snapping = target === SNAP_TARGET

  useImperativeHandle(
    ref,
    () => ({
      async cover(id, forward) {
        const curtain = curtainRef.current
        if (!curtain) return
        current.current = id
        setTarget(id)
        setVisit((count) => count + 1)
        const from = forward ? HIDDEN : 'inset(0% 0% 100% 0%)'
        const sweep = run(
          curtain,
          { clipPath: [from, CLOSED] },
          { duration: 0.75, ease: CURTAIN, delay: 0.15 },
        )
        curtain.style.visibility = '' // hidden after a snap; the sweep starts from fully clipped
        await sweep
      },

      async reveal(forward, onOpen) {
        const curtain = curtainRef.current
        const edge = edgeRef.current
        const flare = flareRef.current
        if (!curtain || !edge || !flare) return

        if (current.current === SNAP_TARGET) {
          // Find the fingertips on this screen, then snap: the fingers flare and throw sparks.
          const narrow = window.matchMedia('(max-width: 767px)').matches
          const { x, y } = snapPoint(scope.current.getBoundingClientRect(), narrow ? 0.63 : 0.5)
          flare.style.left = `${x}px`
          flare.style.top = `${y}px`
          burn(curtain, edge, x, y, -16)
          setSnapAt((last) => ({ x, y, id: (last?.id ?? 0) + 1 }))
          await Promise.all([
            run(flare, { opacity: [0, 1, 0.75], scale: [0.3, 1.35, 1] }, { duration: 0.55, ease: EASE }),
            run(
              '[data-snap-photo]',
              { filter: ['brightness(1)', 'brightness(1.45)', 'brightness(1)'] },
              { duration: 0.6, ease: 'easeOut' },
            ),
          ])

          // Burn away. The section plays in once most of the photo is gone, so
          // the burn uncovers the portrait and the page then rises in, clean.
          let opened = false
          await animate(0, 1, {
            duration: BURN_SECONDS,
            ease: [0.55, 0, 0.25, 1],
            onUpdate: (v) => {
              burn(curtain, edge, x, y, -16 + v * 132)
              if (!opened && v > 0.6) {
                opened = true
                onOpen()
              }
            },
          })
          if (!opened) onOpen()

          // Switch the curtain off outright, then reset it out of sight for next time.
          curtain.style.visibility = 'hidden'
          edge.style.background = ''
          curtain.style.removeProperty('mask-image')
          curtain.style.removeProperty('-webkit-mask-image')
          await Promise.all([
            run(curtain, { clipPath: HIDDEN }, { duration: 0 }),
            run(flare, { opacity: 0 }, { duration: 0 }),
          ])
        } else {
          onOpen()
          const to = forward ? 'inset(0% 0% 100% 0%)' : HIDDEN
          await run(curtain, { clipPath: [CLOSED, to] }, { duration: 0.85, ease: CURTAIN, delay: 0.2 })
        }
        current.current = null
        setTarget(null)
      },
    }),
    [run, scope],
  )

  return (
    <div ref={scope} aria-hidden className="pointer-events-none absolute inset-0 z-50">
      <div ref={curtainRef} className="absolute inset-0 overflow-hidden" style={{ clipPath: HIDDEN }}>
        {/* Ember smoke: every section but Experience. */}
        <div className="absolute inset-0 bg-[linear-gradient(165deg,#ff5a1f_0%,#e23a1c_30%,#8f160d_62%,#160705_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_30%_30%,rgb(255_138_76/0.45),transparent_70%)]" />

        {/* The snap photo: always in the page, so it has loaded before it is needed. */}
        <div className="absolute inset-0 bg-ink" style={{ opacity: snapping ? 1 : 0 }}>
          <motion.div
            key={visit}
            className="absolute inset-0"
            initial={{ scale: 1.16 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.3, ease: EASE }}
          >
            <picture>
              <source type="image/avif" srcSet={snap.avif} sizes="100vw" />
              <source type="image/webp" srcSet={snap.webp} sizes="100vw" />
              <img
                data-snap-photo
                src={snap.jpg}
                alt=""
                width={snap.width}
                height={snap.height}
                fetchPriority="low"
                decoding="async"
                className="h-full w-full object-cover object-[50%_50%] max-md:object-[63%_50%]"
              />
            </picture>
          </motion.div>
          <span
            ref={flareRef}
            className="absolute size-[46vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 mix-blend-screen"
            style={{
              background:
                'radial-gradient(closest-side, rgb(255 190 150 / 0.95), rgb(255 90 31 / 0.55) 30%, rgb(226 58 28 / 0.2) 60%, transparent)',
            }}
          />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(6_4_4/0.85),transparent_45%)]" />
        </div>

        <div className="grain absolute -inset-[20%] animate-grain opacity-25 mix-blend-overlay" />

        {target &&
          (snapping ? (
            <div className="absolute bottom-[calc(var(--row-bottom)+1.5rem)] left-5 text-bone md:left-10">
              <motion.p
                className="label text-glow"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.45, ease: EASE }}
              >
                {pad(SECTION_IDS.indexOf(target) + 1)} / {pad(SECTION_IDS.length)}
              </motion.p>
              <span className="mt-3 block overflow-hidden">
                <motion.span
                  className="display block text-[clamp(3.2rem,11vw,11rem)]"
                  initial={{ y: '105%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 1, delay: 0.35, ease: EASE }}
                >
                  {sections[target].label}
                </motion.span>
              </span>
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-ink">
              <p className="label">
                {pad(SECTION_IDS.indexOf(target) + 1)} / {pad(SECTION_IDS.length)}
              </p>
              <p className="display text-[clamp(3.5rem,14vw,14rem)]">{sections[target].label}</p>
            </div>
          ))}
      </div>

      {/* Outside the curtain, so they stay over the page as the photo burns away. */}
      <div ref={edgeRef} className="absolute inset-0" />
      {snapAt &&
        SPARKS.map((spark, i) => (
          <motion.span
            key={`${snapAt.id}-${i}`}
            className={`absolute rounded-full ${spark.hot ? 'bg-[#ffd2b0]' : 'bg-ember'}`}
            style={{
              left: snapAt.x,
              top: snapAt.y,
              width: spark.size,
              height: spark.size,
              boxShadow: '0 0 10px 3px rgb(255 90 31 / 0.7)',
            }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: spark.x, y: spark.y, opacity: [1, 1, 0], scale: 0.3 }}
            transition={{ duration: spark.duration, delay: spark.delay, ease: EASE }}
          />
        ))}
    </div>
  )
}
