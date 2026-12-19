import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { pageForPath } from '../../data/realms'

// After each route change: tell screen readers where they arrived and move
// keyboard focus to the main content, as a full page load would.
export default function RouteAnnouncer() {
  const { pathname } = useLocation()
  const [message, setMessage] = useState('')
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    document.getElementById('main')?.focus({ preventScroll: true })
    const page = pageForPath(pathname)
    const id = setTimeout(() => setMessage(page ? `Arrived at ${page.name}` : 'This path leads nowhere'), 120)
    return () => clearTimeout(id)
  }, [pathname])

  return (
    <p aria-live="polite" aria-atomic="true" className="sr-only">
      {message}
    </p>
  )
}
