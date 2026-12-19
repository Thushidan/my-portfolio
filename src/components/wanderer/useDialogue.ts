import { useEffect, useState } from 'react'

type Options = {
  /** Type each line out letter by letter (off with reduced motion / calm mode). */
  animate: boolean
  /** The speaker is present; typing waits until then. */
  canSpeak: boolean
}

const LETTER_MS = 26

// A line-by-line conversation with a typewriter effect. The first line starts
// fully written (it is in the prerendered page); restart(true) types it out.
export function useDialogue(lines: readonly string[], { animate, canSpeak }: Options) {
  const [index, setIndex] = useState(0)
  const [count, setCount] = useState(lines[0].length)
  const line = lines[index]
  const typing = animate && canSpeak && count < line.length

  useEffect(() => {
    if (!typing) return
    const id = window.setInterval(() => setCount((value) => Math.min(value + 1, line.length)), LETTER_MS)
    return () => window.clearInterval(id)
  }, [typing, line.length])

  const goTo = (next: number, typed: boolean) => {
    setIndex(next)
    setCount(typed && animate ? 0 : lines[next].length)
  }

  const finished = !animate || count >= line.length
  const last = index === lines.length - 1

  return {
    lines,
    index,
    line,
    shown: animate ? line.slice(0, count) : line,
    typing,
    finished,
    last,
    /** Complete the line if it's still typing, otherwise move on (or start again). */
    advance() {
      if (!finished) setCount(line.length)
      else goTo(last ? 0 : index + 1, true)
    },
    restart(typed: boolean) {
      goTo(0, typed)
    },
  }
}

export type Dialogue = ReturnType<typeof useDialogue>
