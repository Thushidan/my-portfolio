// The WAVE lantern's audit: checks the live page the way an accessibility review
// would. Contrast ratios come from the colours the browser actually computed.

export type BadgeKind = 'heading' | 'contrast' | 'graphic' | 'focus'
export type Badge = { kind: BadgeKind; x: number; y: number; text: string; ok: boolean }

export type Report = {
  badges: Badge[]
  headings: { level: number; text: string }[]
  skippedLevel: boolean
  contrast: { checked: number; failed: number; lowest: number }
  graphics: { total: number; described: number; decorative: number; missing: number }
  focusStops: number
}

type RGBA = [number, number, number, number]

const BASE: RGBA = [3, 5, 4, 1] // the page's void background

let probe: CanvasRenderingContext2D | null = null

/** Any CSS colour (rgb, oklab, color(), …) as 0–255 RGB plus alpha, via a 1px canvas. */
function parse(css: string): RGBA {
  probe ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', {
    willReadFrequently: true,
  })
  if (!probe || !css || css === 'transparent') return [0, 0, 0, 0]
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = '#000'
  probe.fillStyle = css
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data
  return [r, g, b, a / 255]
}

const over = (top: RGBA, bottom: RGBA): RGBA => {
  const a = top[3]
  return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1) as RGBA
}

const FIRST_COLOUR = /(rgba?\([^)]*\)|oklab\([^)]*\)|oklch\([^)]*\)|color\([^)]*\)|#[0-9a-f]{3,8}\b)/i

/** The colour behind an element: its own and its ancestors' backgrounds, blended. */
function backdrop(element: Element): RGBA {
  const layers: RGBA[] = []
  for (let node: Element | null = element; node; node = node.parentElement) {
    const style = getComputedStyle(node)
    let colour = parse(style.backgroundColor)
    if (colour[3] === 0 && style.backgroundImage.includes('gradient')) {
      const first = style.backgroundImage.match(FIRST_COLOUR)
      if (first) colour = parse(first[1])
    }
    if (colour[3] > 0) layers.push(colour)
    if (colour[3] >= 0.99) break
  }
  return layers.reduceRight((below, layer) => over(layer, below), BASE)
}

const channel = (value: number) => {
  const c = value / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const luminance = ([r, g, b]: RGBA) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)

export function contrastRatio(a: RGBA, b: RGBA) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function hiddenFromEveryone(element: Element) {
  if (element.closest('[aria-hidden="true"], [hidden], .sr-only')) return true
  const rect = element.getBoundingClientRect()
  if (rect.width < 2 || rect.height < 2) return true
  for (let node: Element | null = element; node; node = node.parentElement) {
    const style = getComputedStyle(node)
    if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) return true
  }
  return false
}

const at = (rect: DOMRect, dx = 0, dy = 0) => ({
  x: Math.max(2, Math.min(rect.left + window.scrollX + dx, document.documentElement.scrollWidth - 64)),
  y: Math.max(2, rect.top + window.scrollY + dy),
})

const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex]'

// Inline text (a span in a sentence) is badged at the edge of the block it sits in,
// so the badge never covers the words that follow it on the same line.
function blockOf(element: Element) {
  let node: Element = element
  while (node.parentElement && getComputedStyle(node).display.startsWith('inline')) node = node.parentElement
  return node
}

// Contrast badges that would land on one another line up side by side (a row below
// would sit on the next line of text), wrapping only at the edge of the page.
const BADGE_HEIGHT = 17
const badgeWidth = (text: string) => text.length * 6.5 + 12
type Placed = { x: number; y: number; w: number }
function clear(placed: Placed[], x: number, y: number, w: number) {
  const limit = document.documentElement.clientWidth + window.scrollX - 4
  let spot = { x, y, w }
  for (let tries = 0; tries < 12; tries++) {
    const hit = placed.find(
      (b) => spot.x < b.x + b.w && b.x < spot.x + w && Math.abs(b.y - spot.y) < BADGE_HEIGHT,
    )
    if (!hit) break
    spot = { x: hit.x + hit.w + 3, y: spot.y, w }
    if (spot.x + w > limit) spot = { x, y: spot.y + BADGE_HEIGHT, w }
  }
  placed.push(spot)
  return spot
}

export function audit(root: HTMLElement): Report {
  const badges: Badge[] = []

  // Headings and their order
  const headings = [...root.querySelectorAll<HTMLHeadingElement>('h1, h2, h3, h4, h5, h6')]
    .filter((h) => !h.closest('[aria-hidden="true"]'))
    .map((h) => ({ element: h, level: Number(h.tagName[1]), text: h.textContent?.trim() ?? '' }))
  let skippedLevel = false
  headings.forEach((heading, i) => {
    const previous = headings[i - 1]?.level ?? 0
    const ok = heading.level <= previous + 1
    if (!ok) skippedLevel = true
    if (!hiddenFromEveryone(heading.element))
      badges.push({
        kind: 'heading',
        ...at(heading.element.getBoundingClientRect(), -40, 2),
        text: `H${heading.level}`,
        ok,
      })
  })

  // Text contrast, once per element that holds text directly
  const seen = new Set<Element>()
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let lowest = Infinity
  let checked = 0
  let failed = 0
  const placed: Placed[] = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const element = node.parentElement
    if (!element || seen.has(element) || (node.textContent?.trim().length ?? 0) < 2) continue
    seen.add(element)
    if (hiddenFromEveryone(element)) continue
    const style = getComputedStyle(element)
    const background = backdrop(element)
    const ratio = contrastRatio(over(parse(style.color), background), background)
    const size = parseFloat(style.fontSize)
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700)
    const ok = ratio >= (large ? 3 : 4.5)
    checked++
    if (!ok) failed++
    lowest = Math.min(lowest, ratio)
    if (checked <= 90) {
      const rect = blockOf(element).getBoundingClientRect()
      const text = `${ratio.toFixed(1)}:1`
      const spot = at(rect, rect.width + 4, -6)
      const { x, y } = clear(placed, spot.x, spot.y, badgeWidth(text))
      badges.push({ kind: 'contrast', x, y, text, ok })
    }
  }

  // Images and graphics
  const graphics = { total: 0, described: 0, decorative: 0, missing: 0 }
  for (const element of root.querySelectorAll('img, svg[role="img"], [role="img"], canvas')) {
    const rect = element.getBoundingClientRect()
    if (rect.width < 40 || rect.height < 40) continue
    graphics.total++
    const decorative = Boolean(element.closest('[aria-hidden="true"]')) || element.getAttribute('alt') === ''
    const name = element.getAttribute('alt') || element.getAttribute('aria-label')
    let text: string
    if (decorative) {
      graphics.decorative++
      text = element.tagName === 'CANVAS' ? '3D scene · decorative' : 'decorative'
    } else if (name) {
      graphics.described++
      text = `alt: “${name.length > 28 ? `${name.slice(0, 27)}…` : name}”`
    } else {
      graphics.missing++
      text = 'missing alt'
    }
    badges.push({ kind: 'graphic', ...at(rect, 6, 6), text, ok: text !== 'missing alt' })
  }

  // Focus order (DOM order; nothing here uses a positive tabindex)
  let focusStops = 0
  for (const element of root.querySelectorAll<HTMLElement>(FOCUSABLE)) {
    if (element.tabIndex < 0 || element.matches(':disabled') || hiddenFromEveryone(element)) continue
    focusStops++
    badges.push({
      kind: 'focus',
      ...at(element.getBoundingClientRect(), -9, -9),
      text: String(focusStops),
      ok: true,
    })
  }

  return {
    badges,
    headings: headings.map(({ level, text }) => ({ level, text })),
    skippedLevel,
    contrast: { checked, failed, lowest: Number.isFinite(lowest) ? lowest : 0 },
    graphics,
    focusStops,
  }
}
