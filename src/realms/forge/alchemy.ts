// Design Alchemy: three ingredients that, brewed together, become a working
// UI component. Plain data, shared by the page and the 3D cauldron.

export type IngredientId = 'frame' | 'tokens' | 'type'

export type Ingredient = { id: IngredientId; name: string; note: string; colour: string }

export const INGREDIENTS: Ingredient[] = [
  { id: 'frame', name: 'Figma frame', note: 'Layout, spacing and the grid', colour: '#3BA4FF' },
  { id: 'tokens', name: 'Colour tokens', note: 'Every colour, named once', colour: '#2BE47F' },
  { id: 'type', name: 'Type scale', note: 'Sizes from a single ratio', colour: '#9ED8FF' },
]

const MURK = [14, 42, 31] // an empty cauldron: dark, murky green
const TOXIC = [163, 255, 79]

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const toHex = (channels: number[]) =>
  `#${channels.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`
const mix = (a: number[], b: number[], t: number) => a.map((value, i) => value + (b[i] - value) * t)

/** The potion's colour once these ingredients are in: each one tints it, and
 *  the finished brew flares towards toxic green. */
export function potionColour(added: readonly IngredientId[], done: boolean) {
  if (!added.length) return toHex(MURK)
  const colours = INGREDIENTS.filter((item) => added.includes(item.id)).map((item) => rgb(item.colour))
  const average = colours.reduce((sum, c) => sum.map((value, i) => value + c[i] / colours.length), [0, 0, 0])
  const strength = 0.45 + 0.18 * added.length
  const brew = mix(MURK, average, Math.min(strength, 1))
  return toHex(done ? mix(brew, TOXIC, 0.35) : brew)
}
