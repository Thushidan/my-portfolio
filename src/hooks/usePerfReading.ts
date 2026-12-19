import { useEffect, useState } from 'react'

// "Seer's reading": how long this page took to load, measured by the browser itself.
const formatDuration = (ms: number) => (ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`)

export function usePerfReading(): string | null {
  const [reading, setReading] = useState<string | null>(null)

  useEffect(() => {
    if (typeof PerformanceObserver === 'undefined') return
    const report = (entry: PerformanceEntry) => {
      const nav = entry as PerformanceNavigationTiming
      if (nav.loadEventEnd > 0) setReading(formatDuration(nav.loadEventEnd))
    }
    const observer = new PerformanceObserver((list) => list.getEntries().forEach(report))
    try {
      observer.observe({ type: 'navigation', buffered: true })
    } catch {
      return
    }
    // The navigation entry may be reported before the load event has finished.
    const onLoad = () => setTimeout(() => performance.getEntriesByType('navigation').forEach(report), 0)
    if (document.readyState === 'complete') onLoad()
    else window.addEventListener('load', onLoad, { once: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('load', onLoad)
    }
  }, [])

  return reading
}
