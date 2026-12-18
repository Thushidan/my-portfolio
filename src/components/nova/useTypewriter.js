import { useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'

// Reveals `text` a couple of characters at a time. `skip()` shows it all at once.
export function useTypewriter(text, speed = 18) {
  const reduce = useReducedMotion()
  const [state, setState] = useState({ text, count: 0 })

  // Start again whenever the text changes.
  if (state.text !== text) setState({ text, count: 0 })
  const count = state.text === text ? state.count : 0

  useEffect(() => {
    if (reduce || !text) return
    const id = setInterval(() => {
      setState((s) => (s.count >= s.text.length ? s : { ...s, count: s.count + 2 }))
    }, speed)
    return () => clearInterval(id)
  }, [text, speed, reduce])

  const done = reduce || count >= text.length
  return {
    shown: done ? text : text.slice(0, count),
    done,
    skip: () => setState({ text, count: text.length }),
  }
}
