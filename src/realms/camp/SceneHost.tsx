import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { live, useScene } from '../../scene/sceneBus'

// three.js, R3F and drei live in this chunk, loaded after the page is ready.
const World = lazy(() => import('../../scene/World'))

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    useScene.getState().setFailed()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

// True only for hardware-accelerated WebGL. Where the browser would draw in
// software (no GPU, a blocked driver, some virtual machines) the 3D world would
// be slow and drain the battery, so those visitors keep the painted 2D realm.
function webglAvailable() {
  try {
    const canvas = document.createElement('canvas')
    const options: WebGLContextAttributes = { failIfMajorPerformanceCaveat: true }
    const gl = canvas.getContext('webgl2', options) ?? canvas.getContext('webgl', options)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(gl)
  } catch {
    return false
  }
}

// Lantern light: the scene is dimmed except around Lumen's lantern, or around
// the dialogue choice under the pointer or keyboard focus.
function LanternLight({ on }: { on: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!on) return
    let frame = 0
    const at = { x: live.lantern.x, y: live.lantern.y }
    const step = () => {
      const element = ref.current
      if (element) {
        let x = live.lantern.x
        let y = live.lantern.y
        if (live.focus) {
          const rect = live.focus.getBoundingClientRect()
          x = (rect.left + rect.width / 2) / window.innerWidth
          y = (rect.top + rect.height / 2) / window.innerHeight
        }
        const ease = reduce ? 1 : 0.1
        at.x += (x - at.x) * ease
        at.y += (y - at.y) * ease
        element.style.setProperty('--lx', `${(at.x * 100).toFixed(2)}%`)
        element.style.setProperty('--ly', `${(at.y * 100).toFixed(2)}%`)
      }
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [on, reduce])

  return (
    <div
      ref={ref}
      className={`absolute inset-0 transition-opacity duration-1000 ${on ? 'opacity-100' : 'opacity-0'}`}
      style={{
        background:
          'radial-gradient(circle at var(--lx, 72%) var(--ly, 55%), rgb(3 5 4 / 0) 0, rgb(3 5 4 / 0) 7rem, rgb(3 5 4 / 0.48) 32rem)',
      }}
    />
  )
}

// The 3D world behind the camp page, rendered into <body> so page transitions
// never move it. Starts once the browser is idle; until then (and without WebGL)
// the shared night-sky backdrop shows.
export default function SceneHost() {
  const calm = useReducedMotion()
  const [device, setDevice] = useState<{ mobile: boolean } | null>(null)
  const ready = useScene((state) => state.ready)
  const failed = useScene((state) => state.failed)
  const phase = useScene((state) => state.phase)

  useEffect(() => {
    if (!webglAvailable()) {
      useScene.getState().setFailed()
      return
    }
    const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
    const begin = () => setDevice({ mobile })
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(begin, { timeout: 1200 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(begin, 200)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      live.pointer.x = (event.clientX / window.innerWidth) * 2 - 1
      live.pointer.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  if (!device || failed) return null
  const inCamp = phase === 'camp'

  return createPortal(
    <div aria-hidden data-hud className="pointer-events-none fixed inset-0" style={{ zIndex: -9 }}>
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
      >
        <SceneBoundary>
          <Suspense fallback={null}>
            <World calm={calm} mobile={device.mobile} />
          </Suspense>
        </SceneBoundary>
      </div>
      <LanternLight on={ready && inCamp} />
      {/* Keeps the text readable over the scene: left side on wide screens,
          top and bottom bands on tall ones. */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${ready && inCamp ? 'opacity-100' : 'opacity-0'} bg-[linear-gradient(180deg,rgb(3_5_4/0.82)_0%,rgb(3_5_4/0.35)_34%,transparent_48%,transparent_62%,rgb(3_5_4/0.8)_82%)] lg:bg-[linear-gradient(90deg,rgb(3_5_4/0.9)_0%,rgb(3_5_4/0.65)_38%,transparent_62%)]`}
      />
    </div>,
    document.body,
  )
}
