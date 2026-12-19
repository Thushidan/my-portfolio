import type { SVGProps } from 'react'
import { RUNE_PATHS, type RuneName } from './runes'

export type { RuneName }

type Props = SVGProps<SVGSVGElement> & { rune: RuneName; title?: string }

// One of the eight original runes, drawn with the current text colour.
export default function RuneGlyph({ rune, title, strokeWidth = 1.6, ...props }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      {...props}
    >
      <path d={RUNE_PATHS[rune]} />
    </svg>
  )
}
