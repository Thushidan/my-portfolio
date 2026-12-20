import { useEffect, useState } from 'react'

/** The current time in a time zone, as "14:32", updated every few seconds. */
export function useClock(timeZone: string) {
  const [time, setTime] = useState('')
  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' })
    const tick = () => setTime(format.format(new Date()))
    tick()
    const id = window.setInterval(tick, 10_000)
    return () => window.clearInterval(id)
  }, [timeZone])
  return time
}
