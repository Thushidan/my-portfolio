import { Billboard, Sparkles } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  InstancedMesh,
  Mesh,
  Object3D,
  PointLight,
  ShaderMaterial,
  Sprite,
} from 'three'
import Lumen from './Lumen'
import { FIRE } from './layout'
import { CAMP_SET } from './sceneBus'
import { flameMaterial, glowTexture, palette, seeded } from './util'

function FireStones() {
  const ref = useRef<InstancedMesh>(null)
  const count = 11
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const random = seeded(5)
    const dummy = new Object3D()
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2
      const s = 0.14 + random() * 0.06
      dummy.position.set(Math.cos(angle) * 0.62, s * 0.5, Math.sin(angle) * 0.62)
      dummy.rotation.set(random() * 3, random() * 3, random() * 3)
      dummy.scale.set(s * 1.3, s, s)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#1f2925" flatShading roughness={0.85} />
    </instancedMesh>
  )
}

// Logs leaning together like a teepee: each is tilted so its top meets the centre.
function Logs() {
  return [0, 1, 2, 3, 4].map((i) => (
    <group key={i} rotation-y={(i / 5) * Math.PI * 2 + 0.3}>
      <mesh position={[0, 0.22, -0.2]} rotation-x={0.42}>
        <cylinderGeometry args={[0.055, 0.07, 0.95, 6]} />
        <meshStandardMaterial color="#24180f" emissive="#0d4a2a" emissiveIntensity={0.55} flatShading />
      </mesh>
    </group>
  ))
}

const FLAMES = [
  { position: [0, 0.86, 0], scale: [1.15, 1.85, 1], seed: 0.1 },
  { position: [-0.18, 0.6, 0.06], scale: [0.72, 1.2, 1], seed: 0.47 },
  { position: [0.2, 0.55, -0.04], scale: [0.62, 1.05, 1], seed: 0.83 },
] as const

function Flames() {
  const materials = useMemo(() => FLAMES.map((flame) => flameMaterial(flame.seed)), [])
  const meshes = useRef<(Mesh | null)[]>([])
  useFrame((state) => {
    for (const mesh of meshes.current) {
      if (mesh) (mesh.material as ShaderMaterial).uniforms.uTime.value = state.clock.elapsedTime
    }
  })
  return FLAMES.map((flame, i) => (
    <Billboard key={i} position={[...flame.position]} lockX lockZ>
      <mesh
        ref={(mesh: Mesh | null) => {
          meshes.current[i] = mesh
        }}
        material={materials[i]}
        scale={[...flame.scale]}
      >
        <planeGeometry />
      </mesh>
    </Billboard>
  ))
}

// Blue embers rising from the fire, recycled when they fade out.
function Embers({ count }: { count: number }) {
  const state = useMemo(() => {
    const random = seeded(13)
    const positions = new Float32Array(count * 3)
    const motes = Array.from({ length: count }, () => ({
      life: random(),
      speed: 0.35 + random() * 0.55,
      drift: (random() - 0.5) * 0.5,
      phase: random() * 6,
      x: (random() - 0.5) * 0.4,
      z: (random() - 0.5) * 0.4,
    }))
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(positions, 3))
    return { motes, positions, geometry, random }
  }, [count])

  useFrame((frame, delta) => {
    const { motes, positions, geometry, random } = state
    const t = frame.clock.elapsedTime
    motes.forEach((mote, i) => {
      mote.life += delta * mote.speed * 0.35
      if (mote.life > 1) {
        mote.life = 0
        mote.x = (random() - 0.5) * 0.4
        mote.z = (random() - 0.5) * 0.4
      }
      const height = mote.life * 3.2
      positions[i * 3] = mote.x + Math.sin(t * 1.3 + mote.phase) * 0.18 * mote.life + mote.drift * mote.life
      positions[i * 3 + 1] = 0.45 + height
      positions[i * 3 + 2] = mote.z + Math.cos(t * 1.1 + mote.phase) * 0.12 * mote.life
    })
    geometry.getAttribute('position').needsUpdate = true
  })

  return (
    <points geometry={state.geometry} frustumCulled={false}>
      <pointsMaterial
        map={glowTexture()}
        color={palette.spectral}
        size={0.11}
        transparent
        opacity={0.95}
        blending={AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  )
}

function Tent() {
  return (
    <group position={[3.3, 0, -3.3]} rotation-y={-0.55}>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.5, 0.58, 0]} rotation-z={side * -0.78}>
          <boxGeometry args={[0.04, 1.55, 2.1]} />
          <meshStandardMaterial color="#0e1b2b" roughness={1} flatShading />
        </mesh>
      ))}
      <mesh position={[0, 1.15, 1.1]}>
        <cylinderGeometry args={[0.025, 0.025, 2.3, 5]} />
        <meshStandardMaterial color="#2a1f16" />
      </mesh>
      {/* A faint lantern-glow left on inside */}
      <sprite position={[0, 0.45, 0.6]} scale={[1.6, 1.2, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color={palette.moss}
          transparent
          opacity={0.7}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  )
}

export default function CampSet({
  visible,
  mobile,
  calm,
}: {
  visible: boolean
  mobile: boolean
  calm: boolean
}) {
  const light = useRef<PointLight>(null)
  const halo = useRef<Sprite>(null)

  useFrame((state) => {
    if (!visible) return
    const t = state.clock.elapsedTime
    const flicker = calm
      ? 1
      : 1 + Math.sin(t * 9.3) * 0.08 + Math.sin(t * 23.1) * 0.05 + Math.sin(t * 3.7) * 0.06
    if (light.current) light.current.intensity = visible ? 26 * flicker : 0
    if (halo.current) halo.current.material.opacity = 0.5 * flicker
  })

  return (
    <group name={CAMP_SET} visible={visible}>
      <group position={FIRE}>
        <mesh rotation-x={-Math.PI / 2} position-y={0.012}>
          <circleGeometry args={[0.55, 20]} />
          <meshBasicMaterial color="#0a2a1b" />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
          <planeGeometry args={[6, 6]} />
          <meshBasicMaterial
            map={glowTexture()}
            color={palette.venom}
            transparent
            opacity={0.22}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <FireStones />
        <Logs />
        {/* In calm mode the world redraws only on change, so the flames hold still. */}
        <Flames />
        <sprite ref={halo} position-y={0.7} scale={[3.4, 3.4, 1]}>
          <spriteMaterial
            map={glowTexture()}
            color={palette.venom}
            transparent
            opacity={0.5}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
        <pointLight
          ref={light}
          position-y={0.95}
          color={palette.venom}
          intensity={26}
          distance={20}
          decay={2}
        />
        {!calm && <Embers count={mobile ? 16 : 34} />}
      </group>

      <Tent />
      {/* A log to sit on */}
      <mesh position={[FIRE.x + 0.2, 0.16, FIRE.z - 1.35]} rotation={[0, 0.25, Math.PI / 2]}>
        <cylinderGeometry args={[0.16, 0.17, 1.7, 7]} />
        <meshStandardMaterial color="#22180f" flatShading roughness={0.9} />
      </mesh>
      {!calm && (
        <Sparkles
          count={mobile ? 10 : 20}
          scale={[9, 3, 7]}
          position={[FIRE.x + 1.5, 1.5, FIRE.z]}
          size={4}
          speed={0.3}
          color="#A3FF4F"
        />
      )}
      <Lumen active={visible} calm={calm} />
    </group>
  )
}
