import { ChevronRight, Flame, RotateCcw } from 'lucide-react'
import { useId, type ReactNode, type Ref } from 'react'
import type { Dialogue } from './useDialogue'

type Props = {
  dialogue: Dialogue
  speaker: string
  ref?: Ref<HTMLElement>
  /** Extra controls beside Continue (the dock puts its Close button here). */
  actions?: ReactNode
  className?: string
}

// Lumen's speech. The visible text types out; a hidden live region gives screen
// readers each whole line. Continue (click or Enter) completes a line at once.
export default function DialogueBox({ dialogue, speaker, ref, actions, className = '' }: Props) {
  const { line, shown, typing, finished, last } = dialogue
  const nameId = useId()
  const waiting = shown.length === 0

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-labelledby={nameId}
      className={`grimoire-border relative rounded-2xl bg-obsidian/85 px-5 pt-4 pb-2 backdrop-blur-md outline-none focus-visible:shadow-none focus-visible:outline-none sm:px-6 ${className}`}
    >
      <p id={nameId} className="flex items-center gap-2 font-display text-sm font-bold text-venom">
        <Flame className="size-4" aria-hidden />
        {speaker}
        <span className="font-sans text-xs font-normal text-ash">· your guide</span>
      </p>

      {/* Every line, invisible, sets the height: the box never jumps while typing. */}
      <div aria-hidden className="mt-1.5 grid text-lead text-bone italic">
        {dialogue.lines.map((text) => (
          <span key={text} className="invisible col-start-1 row-start-1">
            {text}
          </span>
        ))}
        <span className="col-start-1 row-start-1">
          {waiting ? <span className="animate-rune-pulse text-ash not-italic">…</span> : shown}
          {typing && <span className="ml-0.5 inline-block animate-rune-pulse text-venom not-italic">▍</span>}
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {line}
      </p>

      {/* Left on phones, where the floating map button sits bottom-right. */}
      <div className="mt-1 flex flex-wrap items-center justify-start gap-1 sm:justify-end">
        {actions}
        <button
          type="button"
          onClick={dialogue.advance}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-frost transition-colors hover:bg-abyss hover:text-bone"
        >
          {!finished ? 'Show all' : last ? 'Hear again' : 'Continue'}
          {finished && last ? (
            <RotateCcw className="size-4" aria-hidden />
          ) : (
            <ChevronRight className="size-4" aria-hidden />
          )}
        </button>
      </div>
    </section>
  )
}
