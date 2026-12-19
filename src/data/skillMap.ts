import { kingdoms, skills, type KingdomId, type SkillGroupId } from './content'

// Where each skill was used, for the Arcane Forge constellation. Most links come
// from each kingdom's stack in content.ts; the rest are read from the CV's
// highlights (noted beside each). Skills with no kingdom are shown as part of
// his wider toolkit. Owner: correct any of these here.
const STACK_NAMES: Record<string, string[]> = {
  'React JS': ['React.js'],
  JavaScript: ['JavaScript'],
  Sass: ['SCSS'],
  'Tailwind CSS': ['Tailwind CSS'],
  Figma: ['Figma'],
}

const FROM_HIGHLIGHTS: Record<string, KingdomId[]> = {
  JavaScript: ['tower'], // React.js work at Techlabs
  'UX Research & Development': ['citadel', 'tower'], // UX principles at Creo360; UX research per task at Techlabs
  'UX Audit & Metrics': ['citadel'], // applied UX standards across the product
  'UI Design & Implementation': ['hive', 'citadel', 'tower'], // pixel-perfect builds, car rental UI, UI components
  Figma: ['citadel'], // led the design team on the car rental UI
  'Agile Scrum': ['tower'], // sprint-based workflow
}

const ORDER: KingdomId[] = ['harbour', 'hive', 'citadel', 'tower']

function kingdomsFor(skill: string): KingdomId[] {
  const names = STACK_NAMES[skill] ?? []
  const found = new Set<KingdomId>(FROM_HIGHLIGHTS[skill] ?? [])
  for (const kingdom of kingdoms)
    if (kingdom.stack.some((item) => names.includes(item))) found.add(kingdom.id)
  return ORDER.filter((id) => found.has(id))
}

// Positions in the sky box, -1…1 on each axis (y up). "wide" is the 16:10 sky on
// tablets and up; "tall" is the 3:4 sky on phones, laid out so every star keeps
// a 44px touch target clear of its neighbours.
export type Point = readonly [number, number]
// label: where the constellation's name sits (wide sky only; phones list names in the panel).
type Layout = { wide: Point[]; tall: Point[]; label: Point }

const LAYOUT: Record<SkillGroupId, Layout> = {
  frontend: {
    wide: [
      [-0.86, 0.6],
      [-0.7, 0.8],
      [-0.54, 0.56],
      [-0.38, 0.78],
      [-0.22, 0.54],
    ],
    tall: [
      [-0.74, 0.84],
      [-0.26, 0.72],
      [0.22, 0.86],
      [0.7, 0.72],
      [-0.74, 0.5],
    ],
    label: [-0.54, 0.94],
  },
  apprentice: {
    wide: [
      [-0.04, 0.82],
      [0.1, 0.6],
    ],
    tall: [
      [-0.26, 0.42],
      [0.22, 0.5],
    ],
    label: [0.03, 0.95],
  },
  design: {
    wide: [
      [0.34, 0.74],
      [0.52, 0.86],
      [0.68, 0.62],
    ],
    tall: [
      [0.72, 0.4],
      [0.7, 0.1],
      [0.24, 0.16],
    ],
    label: [0.52, 0.47],
  },
  tools: {
    wide: [
      [0.88, 0.32],
      [0.72, 0.1],
      [0.52, 0.26],
      [0.36, 0.06],
    ],
    tall: [
      [-0.74, 0.16],
      [-0.26, 0.1],
      [-0.72, -0.16],
      [-0.24, -0.22],
    ],
    label: [0.72, -0.12],
  },
  data: {
    wide: [
      [0.04, 0.2],
      [0.18, -0.04],
    ],
    tall: [
      [0.24, -0.2],
      [0.72, -0.24],
    ],
    label: [0.11, 0.33],
  },
  perf: {
    wide: [
      [-0.76, 0.14],
      [-0.56, -0.06],
    ],
    tall: [
      [-0.74, -0.5],
      [-0.26, -0.54],
    ],
    label: [-0.66, 0.28],
  },
  methods: {
    wide: [
      [-0.32, -0.14],
      [-0.12, -0.34],
    ],
    tall: [
      [0.24, -0.5],
      [0.72, -0.54],
    ],
    label: [-0.22, -0.02],
  },
}

// Each constellation's colour, from the palette: green magic, blue counter-energy.
const TINT: Record<SkillGroupId, string> = {
  frontend: '#2BE47F',
  apprentice: '#3BA4FF',
  design: '#9ED8FF',
  data: '#3BA4FF',
  tools: '#2BE47F',
  perf: '#A3FF4F',
  methods: '#9ED8FF',
}

// Kingdom beacons along the bottom of the sky, in the order of the road.
export const BEACONS: Record<KingdomId, { wide: Point; tall: Point; short: string }> = {
  harbour: { wide: [-0.72, -0.72], tall: [-0.72, -0.86], short: 'Harbour' },
  hive: { wide: [-0.24, -0.72], tall: [-0.24, -0.86], short: 'Hive' },
  citadel: { wide: [0.24, -0.72], tall: [0.24, -0.86], short: 'Citadel' },
  tower: { wide: [0.72, -0.72], tall: [0.72, -0.86], short: 'Tower' },
}

export type SkillStar = {
  id: string
  name: string
  group: SkillGroupId
  kingdoms: KingdomId[]
  growing: boolean
  wide: Point
  tall: Point
}

export type Constellation = {
  id: SkillGroupId
  label: string
  plain: string
  growing: boolean
  tint: string
  stars: SkillStar[]
  labelAt: Point
}

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export const constellations: Constellation[] = (Object.keys(skills) as SkillGroupId[]).map((group) => ({
  id: group,
  label: skills[group].label,
  plain: skills[group].plain,
  growing: Boolean(skills[group].growing),
  tint: TINT[group],
  labelAt: LAYOUT[group].label,
  stars: skills[group].items.map((name, i) => ({
    id: slug(name),
    name,
    group,
    kingdoms: kingdomsFor(name),
    growing: Boolean(skills[group].growing),
    wide: LAYOUT[group].wide[i],
    tall: LAYOUT[group].tall[i],
  })),
}))

/** Every star, in reading order: the order arrow keys move through. */
export const allStars: SkillStar[] = constellations.flatMap((group) => group.stars)

/** The arc from a star down to a kingdom beacon: start, control point, end. */
export function arc(from: Point, to: Point): [Point, Point, Point] {
  return [from, [from[0] + (to[0] - from[0]) * 0.85, from[1] + (to[1] - from[1]) * 0.25], to]
}
