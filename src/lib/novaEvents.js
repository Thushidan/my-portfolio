import { useEffect, useRef } from 'react'

// A tiny event bus so Nova (the tour bot) can drive other sections:
// spin the cube, filter skills, open roles, type into the terminal, copy the email.
const EVENT = 'nova:action'

export function novaEmit(type, payload) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { type, payload } }))
}

export function useNovaEvent(type, handler) {
  const handlerRef = useRef(handler)

  useEffect(() => {
    handlerRef.current = handler
  })

  useEffect(() => {
    const listener = (event) => {
      if (event.detail?.type === type) handlerRef.current(event.detail.payload)
    }
    window.addEventListener(EVENT, listener)
    return () => window.removeEventListener(EVENT, listener)
  }, [type])
}
