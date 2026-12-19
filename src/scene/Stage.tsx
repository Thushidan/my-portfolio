import { Canvas, useFrame, useThree, type CameraProps } from '@react-three/fiber'
import { useEffect, useRef, useState, type ReactNode } from 'react'

type Props = {
  /** Draw frames (the slot is on screen and the tab is visible). */
  running: boolean
  /** Calm mode or reduced motion: draw only when something changes. */
  calm: boolean
  mobile: boolean
  camera: CameraProps
  onReady(): void
  onFailed(): void
  children: ReactNode
}

// Compiles the scene's shaders before the first frame (off the main thread
// where the browser allows it), so showing the scene never stalls the page.
function Warmup({ onDone }: { onDone: (warm: boolean) => void }) {
  const get = useThree((state) => state.get)
  useEffect(() => {
    let current = true
    const id = window.setTimeout(() => {
      const { gl, scene, camera } = get()
      gl.compileAsync(scene, camera)
        .catch(() => {})
        .then(() => current && onDone(true))
    }, 0)
    return () => {
      current = false
      window.clearTimeout(id)
    }
  }, [get, onDone])
  return null
}

// Reports once the first frames are drawn, so the page can fade the scene in.
function ReadySignal({ onReady }: { onReady(): void }) {
  const frames = useRef(0)
  useFrame((state) => {
    frames.current++
    if (frames.current < 3) state.invalidate()
    if (frames.current === 3) onReady()
  })
  return null
}

// In calm mode nothing animates on its own, so ask for a frame after each change.
function Redraw() {
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => invalidate())
  return null
}

// A small 3D scene inside a page section: transparent, sized by its box.
export default function Stage({ running, calm, mobile, camera, onReady, onFailed, children }: Props) {
  const [warm, setWarm] = useState(false)
  const [hidden, setHidden] = useState(() => document.visibilityState === 'hidden')

  useEffect(() => {
    const onChange = () => setHidden(document.visibilityState === 'hidden')
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])

  const draw = warm && running && !hidden

  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 2]}
      frameloop={!draw ? 'never' : calm ? 'demand' : 'always'}
      gl={{ antialias: !mobile, alpha: true, powerPreference: 'high-performance' }}
      camera={camera}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', onFailed)
      }}
    >
      {children}
      <Warmup onDone={setWarm} />
      {warm && <ReadySignal onReady={onReady} />}
      {calm && <Redraw />}
    </Canvas>
  )
}
