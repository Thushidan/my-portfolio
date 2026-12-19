import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  DoubleSide,
  Group,
  LatheGeometry,
  MathUtils,
  SphereGeometry,
  Mesh,
  PointLight,
  Sprite,
  Vector2,
  Vector3,
} from 'three'
import { LUMEN_SPOT, LUMEN_START } from './layout'
import { anchors, useScene, type LumenState } from './sceneBus'
import { glowTexture, palette } from './util'

// Lumen, the Wanderer: an original hooded traveller in a dark cloak, carrying a
// staff with a lantern of green flame. Built from simple shapes; every pose is
// code, so a modelled character (.glb) could replace it behind the same states.

const CLOAK = '#121c19'
const LINING = '#0f3d2b'
const GLOVE = '#1b2420'

const lathe = (profile: [number, number][], segments: number, phiStart = 0, phiLength = Math.PI * 2) =>
  new LatheGeometry(
    profile.map(([x, y]) => new Vector2(x, y)),
    segments,
    phiStart,
    phiLength,
  )

// Target angles (radians) for each state. Arms hang from the shoulders, so a
// rotation around z swings them out to the side and around x swings them forward.
type Pose = { rightZ: number; rightX: number; leftZ: number; leftX: number; headY: number; headX: number }

function poseFor(state: LumenState | 'walk', t: number): Pose {
  switch (state) {
    case 'wave':
      return {
        rightZ: -2.55 + Math.sin(t * 9) * 0.32,
        rightX: -0.15,
        leftZ: 0.34,
        leftX: -0.2,
        headY: 0,
        headX: -0.08,
      }
    case 'point':
      return { rightZ: -1.42, rightX: -0.62, leftZ: 0.34, leftX: -0.2, headY: -0.42, headX: 0.04 }
    case 'talk':
      return {
        rightZ: -0.38 + Math.sin(t * 2.6) * 0.16,
        rightX: -0.55 + Math.sin(t * 3.4) * 0.14,
        leftZ: 0.34,
        leftX: -0.2,
        headY: Math.sin(t * 0.9) * 0.12,
        headX: Math.sin(t * 7) * 0.05,
      }
    case 'celebrate':
      return {
        rightZ: -2.75 + Math.sin(t * 12) * 0.2,
        rightX: 0,
        leftZ: 0.6,
        leftX: -0.35,
        headY: 0,
        headX: -0.18,
      }
    case 'walk':
      return {
        rightZ: -0.14,
        rightX: Math.sin(t * 7) * 0.32,
        leftZ: 0.34,
        leftX: -0.2,
        headY: 0,
        headX: 0.05,
      }
    default:
      return {
        rightZ: -0.13 + Math.sin(t * 1.3) * 0.02,
        rightX: 0.05,
        leftZ: 0.34,
        leftX: -0.2,
        headY: Math.sin(t * 0.35) * 0.22,
        headX: 0,
      }
  }
}

const WALK_SECONDS = 2.1
const toCamera = new Vector3()

export default function Lumen({ active, calm }: { active: boolean; calm: boolean }) {
  const root = useRef<Group>(null)
  const body = useRef<Group>(null)
  const head = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const lantern = useRef<Group>(null)
  const flame = useRef<Mesh>(null)
  const halo = useRef<Sprite>(null)
  const light = useRef<PointLight>(null)
  const eyes = useRef<Group>(null)
  const walk = useRef({ started: -1, done: false })

  const geometry = useMemo(
    () => ({
      robe: lathe(
        [
          [0, 0.02],
          [0.5, 0.02],
          [0.53, 0.08],
          [0.46, 0.32],
          [0.38, 0.64],
          [0.31, 0.94],
          [0.26, 1.13],
          [0.24, 1.24],
          [0.17, 1.34],
          [0.08, 1.4],
          [0, 1.42],
        ],
        9,
      ),
      // A cape over the shoulders, open at the front to show the green lining.
      cape: lathe(
        [
          [0.36, 0.78],
          [0.33, 0.98],
          [0.29, 1.16],
          [0.27, 1.27],
          [0.19, 1.37],
          [0.1, 1.42],
        ],
        10,
        Math.PI * 0.32,
        Math.PI * 1.36,
      ),
      // The hood: a sphere with its front cut open (widest at eye level, closing
      // towards the crown and chin), showing the darkness inside.
      hood: new SphereGeometry(0.3, 14, 10, Math.PI / 2 + 0.72, Math.PI * 2 - 1.44),
    }),
    [],
  )
  const glow = useMemo(() => glowTexture(), [])

  useFrame((state, delta) => {
    const group = root.current
    if (!group) return
    const t = state.clock.elapsedTime
    const scene = useScene.getState()
    // In calm mode poses are reached at once (the world only redraws on change).
    const rate = calm ? 1000 : 1
    const damp = (from: number, to: number, speed: number) => MathUtils.damp(from, to, speed * rate, delta)

    // Walk in from the trees the first time the camp appears.
    let walking = false
    if (!active) {
      walk.current = { started: -1, done: false }
      group.position.copy(LUMEN_START)
    } else if (!scene.arrived && !calm) {
      if (walk.current.started < 0) walk.current.started = t
      const progress = Math.min((t - walk.current.started) / WALK_SECONDS, 1)
      group.position.lerpVectors(LUMEN_START, LUMEN_SPOT, 1 - Math.pow(1 - progress, 2))
      walking = progress < 1
      if (!walking) {
        walk.current.done = true
        scene.setArrived(true)
      }
    } else if (!walk.current.done) {
      // Calm mode, or already here: stand at the fire straight away.
      group.position.copy(LUMEN_SPOT)
      walk.current.done = true
      if (!scene.arrived) scene.setArrived(true)
    }

    // Face the direction of travel, then turn towards the viewer.
    toCamera.copy(state.camera.position).sub(group.position)
    const facing = walking
      ? Math.atan2(LUMEN_SPOT.x - LUMEN_START.x, LUMEN_SPOT.z - LUMEN_START.z)
      : Math.atan2(toCamera.x, toCamera.z) * 0.75
    group.rotation.y = damp(group.rotation.y, facing, 5)

    const mood: LumenState | 'walk' = walking ? 'walk' : scene.lumen
    const pose = poseFor(mood, t)

    if (body.current) {
      const hop = mood === 'celebrate' ? Math.abs(Math.sin(t * 6.5)) * 0.16 : 0
      const step = walking ? Math.abs(Math.sin(t * 7)) * 0.05 : 0
      const breathe = calm ? 0 : Math.sin(t * 1.8) * 0.012
      body.current.position.y = damp(body.current.position.y, hop + step + breathe, 12)
      body.current.rotation.z = walking ? Math.sin(t * 7) * 0.04 : damp(body.current.rotation.z, 0, 6)
    }
    if (rightArm.current) {
      rightArm.current.rotation.z = damp(rightArm.current.rotation.z, pose.rightZ, 9)
      rightArm.current.rotation.x = damp(rightArm.current.rotation.x, pose.rightX, 9)
    }
    if (leftArm.current) {
      leftArm.current.rotation.z = damp(leftArm.current.rotation.z, pose.leftZ, 8)
      leftArm.current.rotation.x = damp(leftArm.current.rotation.x, pose.leftX, 8)
    }
    if (head.current) {
      head.current.rotation.y = damp(head.current.rotation.y, pose.headY, 4)
      head.current.rotation.x = damp(head.current.rotation.x, pose.headX, 8)
    }
    // Blink now and then.
    if (eyes.current) eyes.current.scale.y = calm || Math.sin(t * 0.9) < 0.985 ? 1 : 0.15

    // The lantern swings and its flame flickers; it flares when Lumen celebrates.
    if (lantern.current) {
      const swing = calm ? 0 : Math.sin(t * 2.1) * 0.12 + (walking ? Math.sin(t * 7) * 0.18 : 0)
      lantern.current.rotation.z = swing
      lantern.current.rotation.x = calm ? 0 : Math.sin(t * 1.7) * 0.06
    }
    const flare = mood === 'celebrate' ? 1.8 : 1
    const flicker = calm ? 1 : 0.85 + Math.sin(t * 13) * 0.08 + Math.sin(t * 29) * 0.05
    if (light.current) light.current.intensity = 5 * flare * flicker
    if (flame.current) flame.current.scale.setScalar(flicker * (flare > 1 ? 1.3 : 1))
    if (halo.current) halo.current.material.opacity = 0.75 * flicker
  })

  return (
    <group ref={root} position={LUMEN_START}>
      {/* Soft shadow on the ground */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.01}>
        <circleGeometry args={[0.7, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.45} depthWrite={false} />
      </mesh>

      <group ref={body}>
        <mesh geometry={geometry.robe}>
          <meshStandardMaterial color={CLOAK} flatShading roughness={0.9} />
        </mesh>
        <mesh geometry={geometry.cape}>
          <meshStandardMaterial color={CLOAK} flatShading roughness={0.85} side={DoubleSide} />
        </mesh>
        {/* Green lining glimpsed down the front */}
        <mesh position={[0, 0.72, 0.31]} rotation-x={-0.18} scale={[0.16, 0.62, 1]}>
          <planeGeometry />
          <meshStandardMaterial color={LINING} emissive={LINING} emissiveIntensity={0.6} side={DoubleSide} />
        </mesh>
        {/* Belt and rune clasp */}
        <mesh position-y={0.86} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.325, 0.022, 6, 18]} />
          <meshStandardMaterial color="#26332d" metalness={0.5} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.86, 0.33]}>
          <circleGeometry args={[0.045, 12]} />
          <meshBasicMaterial color={palette.venom} toneMapped={false} />
        </mesh>
        {/* Mantle around the neck */}
        <mesh position-y={1.34} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.2, 0.07, 6, 14]} />
          <meshStandardMaterial color="#17241f" flatShading roughness={0.9} />
        </mesh>

        <group ref={head} position-y={1.6}>
          <mesh geometry={geometry.hood}>
            <meshStandardMaterial color={CLOAK} flatShading roughness={0.9} side={DoubleSide} />
          </mesh>
          {/* Hood tip falling back */}
          <mesh position={[0, 0.16, -0.22]} rotation-x={-2.15}>
            <coneGeometry args={[0.15, 0.44, 6]} />
            <meshStandardMaterial color={CLOAK} flatShading roughness={0.9} />
          </mesh>
          {/* The darkness inside the hood, and two frost-blue eyes */}
          <mesh>
            <sphereGeometry args={[0.235, 14, 10]} />
            <meshBasicMaterial color="#010302" />
          </mesh>
          <group ref={eyes} position={[0, -0.01, 0.238]}>
            {[-0.07, 0.07].map((x) => (
              <mesh key={x} position-x={x} scale={[1, 0.7, 1]}>
                <sphereGeometry args={[0.036, 10, 8]} />
                <meshBasicMaterial color={palette.frost} toneMapped={false} />
              </mesh>
            ))}
            <sprite scale={[0.55, 0.3, 1]} position-z={0.01}>
              <spriteMaterial
                map={glow}
                color={palette.spectral}
                transparent
                opacity={0.8}
                blending={AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          </group>
        </group>

        {/* Right arm (the viewer's left): points, waves and talks with its hands */}
        <group ref={rightArm} position={[-0.27, 1.27, 0.02]}>
          <mesh position-y={-0.25}>
            <capsuleGeometry args={[0.075, 0.38, 4, 8]} />
            <meshStandardMaterial color={CLOAK} flatShading roughness={0.9} />
          </mesh>
          <mesh position-y={-0.47}>
            <coneGeometry args={[0.11, 0.14, 7, 1, true]} />
            <meshStandardMaterial color={CLOAK} flatShading side={DoubleSide} />
          </mesh>
          <mesh position-y={-0.56}>
            <sphereGeometry args={[0.058, 8, 6]} />
            <meshStandardMaterial color={GLOVE} roughness={0.7} />
          </mesh>
        </group>

        {/* Left arm holds the staff; the lantern hangs from its crook */}
        <group ref={leftArm} position={[0.27, 1.27, 0.02]}>
          <mesh position-y={-0.25}>
            <capsuleGeometry args={[0.075, 0.38, 4, 8]} />
            <meshStandardMaterial color={CLOAK} flatShading roughness={0.9} />
          </mesh>
          <mesh position-y={-0.56}>
            <sphereGeometry args={[0.058, 8, 6]} />
            <meshStandardMaterial color={GLOVE} roughness={0.7} />
          </mesh>
          <group position={[0, -0.56, 0]} rotation-z={-0.34}>
            <mesh position-y={0.32}>
              <cylinderGeometry args={[0.028, 0.034, 2.0, 6]} />
              <meshStandardMaterial color="#2a1f16" roughness={0.8} />
            </mesh>
            {/* Crook at the top of the staff */}
            <mesh position={[0.11, 1.32, 0]} rotation-z={0}>
              <torusGeometry args={[0.11, 0.024, 6, 12, Math.PI]} />
              <meshStandardMaterial color="#2a1f16" roughness={0.8} />
            </mesh>
            <group
              ref={(group: Group | null) => {
                lantern.current = group
                anchors.lantern = group
              }}
              position={[0.22, 1.3, 0]}
            >
              <mesh position-y={-0.04}>
                <torusGeometry args={[0.03, 0.008, 4, 10]} />
                <meshStandardMaterial color="#3a4a43" metalness={0.7} roughness={0.4} />
              </mesh>
              <mesh position-y={-0.11}>
                <coneGeometry args={[0.095, 0.08, 6]} />
                <meshStandardMaterial color="#26332d" metalness={0.6} roughness={0.4} flatShading />
              </mesh>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <mesh
                  key={i}
                  position={[
                    Math.cos((i / 6) * Math.PI * 2) * 0.075,
                    -0.23,
                    Math.sin((i / 6) * Math.PI * 2) * 0.075,
                  ]}
                >
                  <cylinderGeometry args={[0.007, 0.007, 0.2, 4]} />
                  <meshStandardMaterial color="#26332d" metalness={0.6} roughness={0.4} />
                </mesh>
              ))}
              <mesh position-y={-0.34}>
                <cylinderGeometry args={[0.088, 0.075, 0.03, 6]} />
                <meshStandardMaterial color="#26332d" metalness={0.6} roughness={0.4} flatShading />
              </mesh>
              <mesh ref={flame} position-y={-0.23}>
                <sphereGeometry args={[0.045, 10, 8]} />
                <meshBasicMaterial color="#b8ffd8" toneMapped={false} />
              </mesh>
              <sprite ref={halo} position-y={-0.23} scale={[0.85, 0.85, 1]}>
                <spriteMaterial
                  map={glow}
                  color={palette.venom}
                  transparent
                  opacity={0.75}
                  blending={AdditiveBlending}
                  depthWrite={false}
                />
              </sprite>
              <pointLight
                ref={light}
                position-y={-0.23}
                color={palette.venom}
                intensity={5}
                distance={7}
                decay={2}
              />
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}
