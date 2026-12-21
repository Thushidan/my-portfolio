import { animate, motion, useAnimate } from 'framer-motion'
import { useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react'
import { pad, SECTION_IDS, sections, type SectionId } from '../data/sections'
import { dive, snap } from '../lib/assets'
import { CURTAIN, EASE } from '../lib/motion'
import { seeded } from '../lib/random'

export type WipeHandle = {
  /** Sweep the curtain over the page: up from the bottom going forward, down from the top going back. */
  cover(target: SectionId, forward: boolean): Promise<void>
  /** Take the curtain away. `onOpen` runs when the new section should start playing in. */
  reveal(forward: boolean, onOpen: () => void): Promise<void>
}

type Scene = 'snap' | 'dive'
type Point = { x: number; y: number }

/** Sections whose curtain is one of the hooded photos rather than the wall of ember smoke. */
const SCENES: Partial<Record<SectionId, Scene>> = { experience: 'snap', work: 'dive' }

const HIDDEN = 'inset(100% 0% 0% 0%)'
const CLOSED = 'inset(0% 0% 0% 0%)'
const BURN_SECONDS = 1.15
const DIVE_SECONDS = 1.15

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

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const smooth = (value: number) => {
  const t = clamp01(value)
  return t * t * (3 - 2 * t)
}

/**
 * Where a point of a photo (as fractions of its width and height) is on screen,
 * for the photo shown with object-fit: cover. The image's own object-position
 * says which part of the photo this screen crops to.
 */
function onScreen(
  box: DOMRect,
  image: HTMLImageElement | null,
  photo: { width: number; height: number },
  point: Point,
) {
  const [positionX = '50%', positionY = '50%'] = image
    ? getComputedStyle(image).objectPosition.split(' ')
    : []
  const ratio = photo.width / photo.height
  let width = box.width
  let height = box.height
  let left = 0
  let top = 0
  if (box.width / box.height < ratio) {
    width = box.height * ratio
    left = ((box.width - width) * parseFloat(positionX)) / 100
  } else {
    height = box.width / ratio
    top = ((box.height - height) * parseFloat(positionY)) / 100
  }
  return { x: left + point.x * width, y: top + point.y * height }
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

/**
 * The window into the laptop: its lid, pushed in by `zoom` about its middle the
 * way the camera pushes the photo, then opened `open` of the way out to the
 * `corners` past the edges of the screen.
 */
function lidAt(lid: Point[], middle: Point, corners: Point[], zoom: number, open: number) {
  return lid.map((point, i) => {
    const x = middle.x + (point.x - middle.x) * zoom
    const y = middle.y + (point.y - middle.y) * zoom
    return { x: x + (corners[i].x - x) * open, y: y + (corners[i].y - y) * open }
  })
}

const svgPoints = (points: Point[]) => points.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

/** The whole curtain, less a hole in the shape of `hole` (even-odd: the overlap is cut out). */
function cutOut(box: DOMRect, hole: Point[]) {
  const ring = [...hole, hole[0]].map(({ x, y }) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ')
  return `polygon(evenodd, 0px 0px, ${box.width}px 0px, ${box.width}px ${box.height}px, 0px ${box.height}px, 0px 0px, ${ring})`
}

function perimeter(points: Point[]) {
  return points.reduce((sum, point, i) => {
    const next = points[(i + 1) % points.length]
    return sum + Math.hypot(next.x - point.x, next.y - point.y)
  }, 0)
}

/** One of the hooded photos, filling the curtain. It is always in the page, so it has loaded before it is needed. */
function ScenePhoto({
  scene,
  photo,
  shown,
  visit,
  position,
  children,
}: {
  scene: Scene
  photo: typeof snap | typeof dive
  shown: boolean
  visit: number
  position: string
  children?: ReactNode
}) {
  return (
    <div className="absolute inset-0 bg-ink" style={{ opacity: shown ? 1 : 0 }}>
      {/* The camera: still for the snap, pushes into the laptop for the dive. */}
      <div data-scene-camera={scene} className="absolute inset-0">
        <motion.div
          key={visit}
          className="absolute inset-0"
          initial={{ scale: 1.16 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.3, ease: EASE }}
        >
          <picture>
            <source type="image/avif" srcSet={photo.avif} sizes="100vw" />
            <source type="image/webp" srcSet={photo.webp} sizes="100vw" />
            <img
              data-scene-photo={scene}
              src={photo.jpg}
              alt=""
              width={photo.width}
              height={photo.height}
              fetchPriority="low"
              decoding="async"
              className={`h-full w-full object-cover ${position}`}
            />
          </picture>
        </motion.div>
        {children}
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(6_4_4/0.85),transparent_45%)]" />
    </div>
  )
}

const LIGHT =
  'absolute -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 mix-blend-screen [background:radial-gradient(closest-side,rgb(255_196_160/0.42),rgb(255_90_31/0.18)_50%,transparent)]'

// The curtain that sweeps across between sections: a wall of ember smoke with
// the next section's name. Two sections get one of the hooded photos instead.
// Moving to Experience the fingers snap and the photo burns away from them;
// moving to Work the laptop's screen lights up and the camera dives into it.
export default function Wipe({ ref }: { ref: Ref<WipeHandle> }) {
  const [scope, run] = useAnimate<HTMLDivElement>()
  const curtainRef = useRef<HTMLDivElement>(null)
  const edgeRef = useRef<HTMLDivElement>(null)
  const flareRef = useRef<HTMLSpanElement>(null)
  const screenRef = useRef<SVGSVGElement>(null)
  const current = useRef<SectionId | null>(null)
  const [target, setTarget] = useState<SectionId | null>(null)
  const [visit, setVisit] = useState(0) // replays the photo's push-in on each cover
  const [snapAt, setSnapAt] = useState<{ x: number; y: number; id: number } | null>(null)
  const scene = target ? SCENES[target] : undefined

  useImperativeHandle(ref, () => {
    // The fingers snap and throw sparks, then the photo burns away from them.
    async function snapAway(curtain: HTMLElement, edge: HTMLElement, onOpen: () => void) {
      const flare = flareRef.current
      if (!flare) return onOpen()
      const image = scope.current.querySelector<HTMLImageElement>('[data-scene-photo="snap"]')
      const { x, y } = onScreen(scope.current.getBoundingClientRect(), image, snap, snap.point)
      flare.style.left = `${x}px`
      flare.style.top = `${y}px`
      burn(curtain, edge, x, y, -16)
      setSnapAt((last) => ({ x, y, id: (last?.id ?? 0) + 1 }))
      await Promise.all([
        run(flare, { opacity: [0, 1, 0.75], scale: [0.3, 1.35, 1] }, { duration: 0.55, ease: EASE }),
        run(
          '[data-scene-photo="snap"]',
          { filter: ['brightness(1)', 'brightness(1.45)', 'brightness(1)'] },
          { duration: 0.6, ease: 'easeOut' },
        ),
      ])

      // The section plays in once most of the photo is gone, so the burn
      // uncovers the portrait and the page then rises in, clean.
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

      curtain.style.visibility = 'hidden'
      edge.style.background = ''
      curtain.style.removeProperty('mask-image')
      curtain.style.removeProperty('-webkit-mask-image')
      await run(flare, { opacity: 0 }, { duration: 0 })
    }

    // The screen comes on: its rim lights up, it fills with light, the light
    // falls on his face. Then the camera dives into the screen and it opens out
    // over the whole page.
    async function diveIn(curtain: HTMLElement, onOpen: () => void) {
      const root = scope.current
      const svg = screenRef.current
      const camera = root.querySelector<HTMLElement>('[data-scene-camera="dive"]')
      const glass = svg?.querySelector<SVGPolygonElement>('[data-dive-glass]')
      const rim = svg?.querySelector<SVGGElement>('[data-dive-rim]')
      if (!svg || !camera || !glass || !rim) return onOpen()
      const outlines = [glass, ...rim.querySelectorAll('polygon')]

      const box = root.getBoundingClientRect()
      const image = root.querySelector<HTMLImageElement>('[data-scene-photo="dive"]')
      const lid = dive.lid.map((point) => onScreen(box, image, dive, point))
      const middle = {
        x: lid.reduce((sum, point) => sum + point.x, 0) / lid.length,
        y: lid.reduce((sum, point) => sum + point.y, 0) / lid.length,
      }
      const reach = Math.max(box.width, box.height) * 0.08
      const corners = [
        { x: -reach, y: -reach },
        { x: box.width + reach, y: -reach },
        { x: box.width + reach, y: box.height + reach },
        { x: -reach, y: box.height + reach },
      ]
      for (const [name, point] of [
        ['face', dive.face],
        ['keys', dive.keys],
      ] as const) {
        const spot = root.querySelector<HTMLElement>(`[data-dive-light="${name}"]`)
        const { x, y } = onScreen(box, image, dive, point)
        spot?.style.setProperty('left', `${x}px`)
        spot?.style.setProperty('top', `${y}px`)
      }

      const around = perimeter(lid)
      for (const outline of outlines) outline.setAttribute('points', svgPoints(lid))
      rim.style.strokeDasharray = `${around}`
      rim.style.strokeDashoffset = `${around}`
      glass.style.opacity = '0'
      svg.style.visibility = 'visible'
      camera.style.transformOrigin = `${middle.x}px ${middle.y}px`

      await Promise.all([
        animate(around, 0, {
          duration: 0.6,
          ease: [0.65, 0, 0.35, 1],
          onUpdate: (offset) => {
            rim.style.strokeDashoffset = `${offset}`
          },
        }),
        run(glass, { opacity: [0, 1, 0.55, 1] }, { duration: 0.5, delay: 0.2, times: [0, 0.3, 0.5, 1] }),
        run('[data-dive-light]', { opacity: [0, 1] }, { duration: 0.6, delay: 0.25, ease: 'easeOut' }),
        run(
          '[data-scene-photo="dive"]',
          { filter: ['brightness(1)', 'brightness(1.2)'] },
          { duration: 0.6, delay: 0.2, ease: 'easeOut' },
        ),
      ])
      rim.style.strokeDasharray = ''

      // Dive. The window opens under the lit glass, so nothing shows through
      // until the light thins out; the section starts playing in under the
      // light, and has risen by the time it clears.
      let opened = false
      await animate(0, 1, {
        duration: DIVE_SECONDS,
        ease: 'linear',
        onUpdate: (v) => {
          const zoom = 1 + 1.6 * v ** 1.6
          const hole = lidAt(lid, middle, corners, zoom, smooth(v))
          camera.style.transform = `scale(${zoom})`
          curtain.style.clipPath = cutOut(box, hole)
          const points = svgPoints(hole)
          for (const outline of outlines) outline.setAttribute('points', points)
          glass.style.opacity = `${1 - smooth((v - 0.3) / 0.45)}`
          rim.style.opacity = `${1 - smooth((v - 0.5) / 0.45)}`
          if (!opened && v > 0.4) {
            opened = true
            onOpen()
          }
        },
      })
      if (!opened) onOpen()

      curtain.style.visibility = 'hidden'
      svg.style.visibility = 'hidden'
      rim.style.opacity = ''
      camera.style.transform = ''
      await Promise.all([
        run('[data-dive-light]', { opacity: 0 }, { duration: 0 }),
        run('[data-scene-photo="dive"]', { filter: 'brightness(1)' }, { duration: 0 }),
      ])
    }

    return {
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
        curtain.style.visibility = '' // hidden after a scene; the sweep starts from fully clipped
        await sweep
      },

      async reveal(forward, onOpen) {
        const curtain = curtainRef.current
        const edge = edgeRef.current
        if (!curtain || !edge) return onOpen()
        const playing = current.current ? SCENES[current.current] : undefined

        if (playing) {
          if (playing === 'snap') await snapAway(curtain, edge, onOpen)
          else await diveIn(curtain, onOpen)
          // Out of sight now: put it back where the next sweep starts.
          await run(curtain, { clipPath: HIDDEN }, { duration: 0 })
        } else {
          onOpen()
          const to = forward ? 'inset(0% 0% 100% 0%)' : HIDDEN
          await run(curtain, { clipPath: [CLOSED, to] }, { duration: 0.85, ease: CURTAIN, delay: 0.2 })
        }
        current.current = null
        setTarget(null)
      },
    }
  }, [run, scope])

  return (
    <div ref={scope} aria-hidden className="pointer-events-none absolute inset-0 z-50">
      <div ref={curtainRef} className="absolute inset-0 overflow-hidden" style={{ clipPath: HIDDEN }}>
        {/* Ember smoke: every section without a scene. */}
        <div className="absolute inset-0 bg-[linear-gradient(165deg,#ff5a1f_0%,#e23a1c_30%,#8f160d_62%,#160705_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_30%_30%,rgb(255_138_76/0.45),transparent_70%)]" />

        <ScenePhoto
          scene="snap"
          photo={snap}
          shown={scene === 'snap'}
          visit={visit}
          position="object-[50%_50%] max-md:object-[63%_50%]"
        >
          <span
            ref={flareRef}
            className="absolute size-[46vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 mix-blend-screen"
            style={{
              background:
                'radial-gradient(closest-side, rgb(255 190 150 / 0.95), rgb(255 90 31 / 0.55) 30%, rgb(226 58 28 / 0.2) 60%, transparent)',
            }}
          />
        </ScenePhoto>

        <ScenePhoto
          scene="dive"
          photo={dive}
          shown={scene === 'dive'}
          visit={visit}
          position="object-[72%_50%] max-md:object-[77%_50%]"
        >
          <span data-dive-light="face" className={`${LIGHT} size-[56vmin]`} />
          <span data-dive-light="keys" className={`${LIGHT} size-[40vmin]`} />
        </ScenePhoto>

        <div className="grain absolute -inset-[20%] animate-grain opacity-25 mix-blend-overlay" />

        {target &&
          (scene ? (
            // On a phone the laptop fills the bottom of the dive photo, so its title goes up top.
            <div
              className={`absolute bottom-[calc(var(--row-bottom)+1.5rem)] left-5 text-bone md:left-10 ${
                scene === 'dive' ? 'max-md:top-[calc(var(--row-top)+1.5rem)] max-md:bottom-auto' : ''
              }`}
            >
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

      {/* The laptop's screen for the dive: lit glass and a glowing rim, in step with the window cut in the curtain. */}
      <svg
        ref={screenRef}
        className="absolute inset-0 h-full w-full overflow-visible"
        style={{ visibility: 'hidden' }}
      >
        <defs>
          <radialGradient id="dive-light" cx="50%" cy="42%" r="70%">
            <stop offset="0%" stopColor="#ffd2b4" />
            <stop offset="38%" stopColor="#ff9c6a" />
            <stop offset="75%" stopColor="#ff5a1f" />
            <stop offset="100%" stopColor="#b3240f" />
          </radialGradient>
        </defs>
        <polygon data-dive-glass fill="url(#dive-light)" />
        <g data-dive-rim fill="none" stroke="#ffc7a3" strokeLinejoin="round">
          <polygon strokeWidth={14} strokeOpacity={0.12} />
          <polygon strokeWidth={6} strokeOpacity={0.3} />
          <polygon strokeWidth={2} />
        </g>
      </svg>
    </div>
  )
}
