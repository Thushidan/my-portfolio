import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { isRealm, pages, type PageId } from '../../data/realms'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useGameStore } from '../../store/useGameStore'
import RuneGlyph, { type RuneName } from '../ui/RuneGlyph'

type Point = [number, number] // percentages of the map's width and height

type Spot = { id: Exclude<PageId, 'quick'>; landscape: Point; portrait: Point; rune: RuneName }

// The order here is the order of the glowing path across the map.
const SPOTS: Spot[] = [
  { id: 'camp', landscape: [11, 74], portrait: [50, 91], rune: 'sight' },
  { id: 'forge', landscape: [30, 30], portrait: [24, 71], rune: 'weave' },
  { id: 'road', landscape: [51, 66], portrait: [74, 52], rune: 'tide' },
  { id: 'vault', landscape: [70, 28], portrait: [27, 32], rune: 'vault' },
  { id: 'post', landscape: [89, 62], portrait: [70, 11], rune: 'spark' },
]

const MOUNTAINS: Point[][] = [
  [
    [40, 12],
    [44, 4],
    [48, 12],
    [51, 6],
    [55, 12],
  ],
  [
    [78, 86],
    [82, 76],
    [86, 86],
  ],
  [
    [16, 46],
    [19, 38],
    [22, 46],
  ],
]

const TREES: Point[] = [
  [6, 52],
  [9, 56],
  [37, 82],
  [41, 86],
  [60, 44],
  [63, 40],
  [94, 36],
  [22, 14],
]

// A smooth curve through the points (Catmull-Rom converted to cubic Béziers).
function smoothPath(points: Point[]) {
  let d = `M${points[0][0]},${points[0][1]}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`
  }
  return d
}

function MapArt({ orientation }: { orientation: 'landscape' | 'portrait' }) {
  const reduce = useReducedMotion()
  const landscape = orientation === 'landscape'
  // Map percentage coordinates into this orientation's viewBox.
  const width = landscape ? 100 : 60
  const height = landscape ? 60 : 100
  const at = ([x, y]: Point): Point => [(x / 100) * width, (y / 100) * height]
  const route = smoothPath(SPOTS.map((spot) => at(spot[orientation])))
  const swap = ([x, y]: Point): Point => (landscape ? [x, y] : [y, x])

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden
      className={`absolute inset-0 size-full ${landscape ? 'hidden sm:block' : 'sm:hidden'}`}
    >
      <defs>
        <radialGradient id={`map-sky-${orientation}`} cx="50%" cy="40%" r="75%">
          <stop offset="0%" stopColor="#071a33" />
          <stop offset="100%" stopColor="#030504" />
        </radialGradient>
        <filter id={`map-glow-${orientation}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.8" />
        </filter>
      </defs>
      <rect width={width} height={height} fill={`url(#map-sky-${orientation})`} />

      {MOUNTAINS.map((range, i) => (
        <polyline
          key={i}
          points={range.map((p) => at(swap(p)).join(',')).join(' ')}
          fill="none"
          stroke="#8a9c94"
          strokeOpacity="0.35"
          strokeWidth="0.35"
          strokeLinejoin="round"
        />
      ))}
      {TREES.map((p, i) => {
        const [x, y] = at(swap(p))
        return (
          <path
            key={i}
            d={`M${x},${y - 1.6} l1.1,2.4 h-2.2 z`}
            fill="#0f3d2b"
            stroke="#2be47f"
            strokeOpacity="0.35"
            strokeWidth="0.15"
          />
        )
      })}

      {/* The river of spectral light */}
      <path
        d={landscape ? 'M0,48 C20,40 35,58 55,50 S85,30 100,38' : 'M14,0 C26,20 4,38 22,56 S48,80 40,100'}
        fill="none"
        stroke="#3ba4ff"
        strokeOpacity="0.35"
        strokeWidth="0.6"
      />

      {/* The glowing path between the realms */}
      <path
        d={route}
        fill="none"
        stroke="#2be47f"
        strokeOpacity="0.35"
        strokeWidth="1.6"
        filter={`url(#map-glow-${orientation})`}
      />
      <motion.path
        d={route}
        fill="none"
        stroke="#2be47f"
        strokeWidth="0.45"
        strokeDasharray="1.4 1"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: 'easeInOut' }}
      />
    </svg>
  )
}

export default function WorldMap({ currentPath, onTravel }: { currentPath: string; onTravel: () => void }) {
  const visited = useGameStore((state) => state.visited)

  return (
    <div className="relative aspect-[3/5] w-full overflow-hidden rounded-2xl border border-venom/20 sm:aspect-[5/3]">
      <MapArt orientation="landscape" />
      <MapArt orientation="portrait" />
      <ul className="absolute inset-0">
        {SPOTS.map((spot) => {
          const page = pages[spot.id]
          const isCurrent = currentPath === page.path
          const isVisited = isRealm(spot.id) && visited[spot.id]
          const position = {
            '--lx': `${spot.landscape[0]}%`,
            '--ly': `${spot.landscape[1]}%`,
            '--px': `${spot.portrait[0]}%`,
            '--py': `${spot.portrait[1]}%`,
          } as CSSProperties
          return (
            <li
              key={spot.id}
              style={position}
              className="absolute top-(--py) left-(--px) -translate-x-1/2 -translate-y-1/2 sm:top-(--ly) sm:left-(--lx)"
            >
              <Link
                to={page.path}
                onClick={onTravel}
                aria-current={isCurrent ? 'page' : undefined}
                className="group flex flex-col items-center gap-1 rounded-xl p-1.5 text-center"
              >
                <span
                  className={`relative grid size-12 place-items-center rounded-full border-2 transition-transform group-hover:scale-110 ${
                    isVisited
                      ? 'glow-venom border-venom bg-moss text-toxic'
                      : 'border-spectral bg-abyss text-frost shadow-[0_0_18px_rgb(59_164_255/0.45)]'
                  }`}
                >
                  {isCurrent && (
                    <span
                      aria-hidden
                      className="absolute -inset-2 animate-ping rounded-full border border-frost/70"
                    />
                  )}
                  <RuneGlyph rune={spot.rune} className="size-6" />
                  {isVisited && (
                    <span
                      aria-hidden
                      className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-venom text-void"
                    >
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                  )}
                </span>
                <span className="rounded-md bg-void/80 px-2 font-display text-xs font-bold whitespace-nowrap text-bone sm:text-sm">
                  {page.name}
                </span>
                <span className="rounded bg-void/80 px-1.5 text-xs whitespace-nowrap text-frost">
                  {isCurrent ? 'You are here' : page.kind}
                  <span className="sr-only">{isVisited ? ', visited' : ''}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
