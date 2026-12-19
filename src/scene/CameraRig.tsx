import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { CAMP_VIEW, PORTAL_VIEW } from './layout'
import { anchors, live, useScene, type Phase } from './sceneBus'

const position = new Vector3()
const target = new Vector3()
const lantern = new Vector3()
const easeOut = (x: number) => 1 - (1 - x) * (1 - x)

// Moves the camera for each phase: the approach to the portal (pulled in by the
// charge), the flight through the arch, then the camp, framed for the screen shape.
export default function CameraRig({ calm }: { calm: boolean }) {
  const look = useRef(new Vector3().copy(PORTAL_VIEW.target))
  const last = useRef<Phase | null>(null)

  useFrame((state, delta) => {
    const camera = state.camera as PerspectiveCamera
    const { phase } = useScene.getState()
    const { width, height } = state.size
    // 0 on wide screens, 1 on tall phone screens.
    const tall = MathUtils.clamp((1.15 - width / height) / 0.6, 0, 1)
    const t = state.clock.elapsedTime
    let fov: number

    if (phase === 'camp') {
      position.lerpVectors(CAMP_VIEW.wide.position, CAMP_VIEW.tall.position, tall)
      target.lerpVectors(CAMP_VIEW.wide.target, CAMP_VIEW.tall.target, tall)
      fov = MathUtils.lerp(CAMP_VIEW.wide.fov, CAMP_VIEW.tall.fov, tall)
      if (!calm) {
        position.x += Math.sin(t * 0.16) * 0.18 + live.pointer.x * 0.3
        position.y += Math.sin(t * 0.23) * 0.06 - live.pointer.y * 0.12
      }
    } else {
      const fly = live.fly
      position.lerpVectors(PORTAL_VIEW.start, PORTAL_VIEW.charged, easeOut(live.charge))
      position.z += tall * 3.2 * (1 - fly)
      if (fly > 0) position.lerp(PORTAL_VIEW.through, fly)
      // Through the arch the camera levels out and looks straight ahead.
      target.set(0, MathUtils.lerp(PORTAL_VIEW.target.y, 1.8, fly), MathUtils.lerp(0, position.z - 9, fly))
      fov = MathUtils.lerp(50 + tall * 6, 74, fly * fly)
      if (!calm && fly === 0) {
        position.x += Math.sin(t * 0.2) * 0.12 + live.pointer.x * 0.25
        position.y += Math.sin(t * 0.27) * 0.05
      }
    }

    // Jump on a phase change (it happens under the flash); otherwise glide.
    const snap = last.current !== phase || calm || phase === 'opening'
    last.current = phase
    const rate = snap ? Infinity : 4
    camera.position.x = MathUtils.damp(camera.position.x, position.x, rate, delta)
    camera.position.y = MathUtils.damp(camera.position.y, position.y, rate, delta)
    camera.position.z = MathUtils.damp(camera.position.z, position.z, rate, delta)
    look.current.x = MathUtils.damp(look.current.x, target.x, rate, delta)
    look.current.y = MathUtils.damp(look.current.y, target.y, rate, delta)
    look.current.z = MathUtils.damp(look.current.z, target.z, rate, delta)
    camera.lookAt(look.current)
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }

    // Tell the page where the lantern is, for the lantern-light effect.
    if (phase === 'camp' && anchors.lantern) {
      anchors.lantern.getWorldPosition(lantern)
      lantern.y -= 0.23
      lantern.project(camera)
      live.lantern.x = (lantern.x + 1) / 2
      live.lantern.y = (1 - lantern.y) / 2
      live.lantern.visible = lantern.z < 1
    } else {
      live.lantern.visible = false
    }
  })

  return null
}
