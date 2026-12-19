import { useEffect, useState, type RefObject } from 'react'
import { isMobileDevice, webglAvailable } from '../lib/webgl'

export type SceneSlot = {
  /** Mount the 3D scene: the browser is idle, WebGL works and the slot is near the screen. */
  load: boolean
  /** The slot is on screen, so the scene should be drawing. */
  running: boolean
  /** A phone or tablet: lighter scene. */
  mobile: boolean
  /** The 3D scene has drawn its first frames and can be faded in. */
  ready: boolean
  /** No 3D here (no hardware WebGL, or the scene failed): keep the 2D version. */
  failed: boolean
  setReady(ready: boolean): void
  setFailed(): void
}

// Decides when a page's 3D scene may load and run. Nothing happens until the
// browser is idle, so the 2D version always paints first; the scene loads once
// its slot is within a screen of view and draws only while the slot is visible.
export function useSceneSlot(ref: RefObject<HTMLElement | null>): SceneSlot {
  const [idle, setIdle] = useState(false)
  const [near, setNear] = useState(false)
  const [running, setRunning] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailedState] = useState(false)

  useEffect(() => {
    const begin = () => {
      if (!webglAvailable()) setFailedState(true)
      else {
        setMobile(isMobileDevice())
        setIdle(true)
      }
    }
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(begin, { timeout: 1500 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(begin, 250)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const nearby = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), {
      rootMargin: '100% 0px',
    })
    const onScreen = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting))
    nearby.observe(element)
    onScreen.observe(element)
    return () => {
      nearby.disconnect()
      onScreen.disconnect()
    }
  }, [ref])

  return {
    load: idle && near && !failed,
    running,
    mobile,
    ready: ready && !failed,
    failed,
    setReady,
    setFailed: () => setFailedState(true),
  }
}
