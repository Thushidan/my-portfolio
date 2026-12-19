import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import type { Object3D } from 'three'
import CameraRig from './CameraRig'
import CampSet from './CampSet'
import Forest from './Forest'
import PortalSet from './PortalSet'
import { CAMP_SET, PORTAL_SET, live, useScene } from './sceneBus'

// The world is built in pieces, one per task (renderer, forest, portal, camp),
// so that no single long task holds up the page or a press on the portal button.
const STAGES = 4

// Asks for the next piece once the current one is in the scene. It lives inside
// the canvas because the canvas starts drawing only after it has measured itself.
function Stager({ stage, onNext }: { stage: number; onNext: (stage: number) => void }) {
  useEffect(() => {
    if (stage >= STAGES) return
    const id = window.setTimeout(() => onNext(stage + 1), 0)
    return () => window.clearTimeout(id)
  }, [stage, onNext])
  return null
}

// Compiles every shader before the first frame, for both lightings the world
// uses (portal lit, camp lit), so neither the first frame nor the arrival at the
// camp stalls while the GPU driver links programs. Where the browser supports
// it, the compiling happens off the main thread.
function Warmup({ onDone }: { onDone: (warm: boolean) => void }) {
  const get = useThree((state) => state.get)
  useEffect(() => {
    let current = true
    const timers: number[] = []
    const later = (run: () => void) => timers.push(window.setTimeout(run, 0))
    const { gl, scene, camera } = get()
    const [portal, camp] = [PORTAL_SET, CAMP_SET].map((name) => scene.getObjectByName(name))

    // compile() gathers lights only from visible objects, so show one set at a time.
    const compileFor = (only: Object3D | undefined) => {
      const shown = [portal?.visible, camp?.visible]
      if (portal) portal.visible = portal === only
      if (camp) camp.visible = camp === only
      const job = gl.compileAsync(scene, camera)
      if (portal) portal.visible = shown[0] ?? false
      if (camp) camp.visible = shown[1] ?? false
      return job.catch(() => {})
    }

    // The lighting on screen now comes first, each in a task of its own.
    const [now, next] = useScene.getState().phase === 'camp' ? [camp, portal] : [portal, camp]
    later(() =>
      compileFor(now).then(() => {
        if (!current) return
        onDone(true)
        later(() => void compileFor(next))
      }),
    )
    return () => {
      current = false
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [get, onDone])
  return null
}

// Reports when the first frames are on screen, so the page can fade the world in.
function ReadySignal() {
  const frames = useRef(0)
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    invalidate()
    return () => useScene.getState().setReady(false)
  }, [invalidate])
  useFrame((state) => {
    frames.current++
    if (frames.current < 3) state.invalidate()
    if (frames.current === 3) useScene.getState().setReady(true)
  })
  return null
}

// In calm mode the world draws only when something changes: scene state, the
// window size, or the page asking (the portal charge lives outside React).
function Redraw({ calm }: { calm: boolean }) {
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    live.redraw = () => invalidate()
    return () => {
      live.redraw = () => {}
    }
  }, [invalidate])
  useEffect(() => {
    if (!calm) return
    const onResize = () => invalidate()
    window.addEventListener('resize', onResize)
    const unsubscribe = useScene.subscribe(() => invalidate())
    return () => {
      window.removeEventListener('resize', onResize)
      unsubscribe()
    }
  }, [calm, invalidate])
  return null
}

// The 3D realm behind the camp page: the portal clearing and, beyond it, the camp.
// Loaded on its own after the page is up, so it never delays the first paint.
export default function World({ calm, mobile }: { calm: boolean; mobile: boolean }) {
  const phase = useScene((state) => state.phase)
  const [hidden, setHidden] = useState(() => document.visibilityState === 'hidden')
  const [stage, setStage] = useState(1)
  const [warm, setWarm] = useState(false)

  // Stop drawing while the tab is in the background.
  useEffect(() => {
    const onChange = () => setHidden(document.visibilityState === 'hidden')
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])

  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 2]}
      frameloop={hidden || !warm ? 'never' : calm ? 'demand' : 'always'}
      gl={{ antialias: !mobile, powerPreference: 'high-performance' }}
      camera={{ fov: 50, near: 0.1, far: 420, position: [0, 1.75, 8.8] }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', () => useScene.getState().setFailed())
      }}
    >
      <color attach="background" args={['#030504']} />
      <fogExp2 attach="fog" args={['#06120e', 0.024]} />
      <hemisphereLight args={['#2a5480', '#08140e', 1.25]} />
      <directionalLight position={[-30, 40, -60]} color="#9ED8FF" intensity={0.6} />
      {/* Cool moonlight from behind the viewer, so stone and cloth read in the dark */}
      <directionalLight position={[6, 12, 30]} color="#7fb8ff" intensity={0.55} />
      {stage >= 2 && <Forest mobile={mobile} calm={calm} />}
      {stage >= 3 && <PortalSet visible={phase !== 'camp'} mobile={mobile} calm={calm} />}
      {stage >= 4 && <CampSet visible={phase === 'camp'} mobile={mobile} calm={calm} />}
      <CameraRig calm={calm} />
      <Stager stage={stage} onNext={setStage} />
      {stage >= STAGES && <Warmup onDone={setWarm} />}
      {warm && <ReadySignal />}
      <Redraw calm={calm} />
    </Canvas>
  )
}
