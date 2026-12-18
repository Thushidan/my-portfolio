import { useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'

const GLYPHS = '!<>-_/[]{}=+*^?#01'
const FRAMES = 20

// Cycles through `words`, decoding each one from random glyphs.
export default function ScrambleText({ words, interval = 3000 }) {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [text, setText] = useState(words[0])

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval)
    return () => clearInterval(id)
  }, [words.length, interval])

  useEffect(() => {
    const target = words[index]
    if (reduce) return
    let frame = 0
    const id = setInterval(() => {
      frame += 1
      const revealed = (frame / FRAMES) * target.length
      setText(
        [...target]
          .map((char, i) =>
            char === ' ' || i < revealed ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
          )
          .join(''),
      )
      if (frame >= FRAMES) clearInterval(id)
    }, 35)
    return () => clearInterval(id)
  }, [index, words, reduce])

  return <span aria-hidden>{reduce ? words[index] : text}</span>
}
