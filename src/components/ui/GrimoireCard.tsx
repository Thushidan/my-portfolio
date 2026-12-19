import type { ElementType, HTMLAttributes, ReactNode } from 'react'
import RuneGlyph, { type RuneName } from './RuneGlyph'

type Props = HTMLAttributes<HTMLElement> & {
  as?: ElementType
  rune?: RuneName
  torn?: boolean
  children: ReactNode
}

// An obsidian card with a venom → spectral border, a faint rune etched behind
// the content and (optionally) a torn, burnt bottom edge.
export default function GrimoireCard({
  as: Tag = 'div',
  rune,
  torn = false,
  className = '',
  children,
  ...props
}: Props) {
  return (
    <Tag
      className={`grimoire-border relative overflow-hidden rounded-2xl p-6 sm:p-8 ${torn ? 'torn-edge pb-9 sm:pb-11' : ''} ${className}`}
      {...props}
    >
      {rune && (
        <RuneGlyph
          rune={rune}
          strokeWidth={0.6}
          className="pointer-events-none absolute -top-6 -right-6 size-40 text-venom opacity-[0.07]"
        />
      )}
      <div className="relative">{children}</div>
    </Tag>
  )
}
