import { Stars } from '@react-three/drei'
import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  InstancedMesh,
  Object3D,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { CAMP_ORIGIN } from './sceneBus'
import { glowTexture, seeded, skyMaterial } from './util'

// Paints a geometry in one colour (vertex colours), so trunk and needles can be
// merged into a single mesh and every tree drawn in one call.
function painted(geometry: BufferGeometry, hex: string) {
  const colour = new Color(hex)
  const count = geometry.getAttribute('position').count
  const colours = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) colour.toArray(colours, i * 3)
  geometry.setAttribute('color', new Float32BufferAttribute(colours, 3))
  return geometry
}

function pineGeometry() {
  const trunk = painted(new CylinderGeometry(0.09, 0.14, 1.2, 5).translate(0, 0.6, 0), '#1a130e')
  const tiers = [
    [1.15, 1.9, 1.5],
    [0.9, 1.6, 2.5],
    [0.62, 1.4, 3.4],
  ].map(([radius, height, y]) => painted(new ConeGeometry(radius, height, 7).translate(0, y, 0), '#0d2219'))
  const geometry = mergeGeometries([trunk, ...tiers])!
  return geometry.toNonIndexed()
}

// Clearings: no trees around the portal, around the camp, or between the
// camp and its camera.
function isClear(x: number, z: number) {
  const [cx, , cz] = CAMP_ORIGIN
  if (Math.hypot(x, z) < 7.5) return true
  if (Math.hypot(x - cx - 1.5, z - cz) < 9.5) return true
  if (x > -7 && x < 7 && z > cz && z < cz + 14) return true
  if (x > -3.5 && x < 3.5 && z > 0 && z < 14) return true
  return false
}

function Trees({ count }: { count: number }) {
  const ref = useRef<InstancedMesh>(null)
  const geometry = useMemo(() => pineGeometry(), [])

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const random = seeded(7)
    const dummy = new Object3D()
    const tint = new Color()
    let placed = 0
    for (let tries = 0; placed < count && tries < count * 20; tries++) {
      const x = (random() - 0.5) * 90
      const z = 22 - random() * 130
      if (isClear(x, z)) continue
      const scale = 0.8 + random() * 0.9
      dummy.position.set(x, 0, z)
      dummy.rotation.set(0, random() * Math.PI * 2, (random() - 0.5) * 0.06)
      dummy.scale.set(scale, scale * (0.9 + random() * 0.5), scale)
      dummy.updateMatrix()
      mesh.setMatrixAt(placed, dummy.matrix)
      mesh.setColorAt(placed, tint.setHSL(0.42 + random() * 0.06, 0.4, 0.55 + random() * 0.35))
      placed++
    }
    mesh.count = placed
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [count])

  return (
    <instancedMesh ref={ref} args={[geometry, undefined, count]} frustumCulled={false}>
      <meshStandardMaterial vertexColors flatShading roughness={0.95} />
    </instancedMesh>
  )
}

function Rocks() {
  const ref = useRef<InstancedMesh>(null)
  const count = 46

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const random = seeded(21)
    const dummy = new Object3D()
    const [cx, , cz] = CAMP_ORIGIN
    for (let i = 0; i < count; i++) {
      // Half around the portal clearing, half around the camp.
      const atCamp = i % 2 === 0
      const angle = random() * Math.PI * 2
      const radius = (atCamp ? 5.5 : 4.5) + random() * 4
      const x = (atCamp ? cx + 1.5 : 0) + Math.cos(angle) * radius
      const z = (atCamp ? cz : 0) + Math.sin(angle) * radius
      const scale = 0.12 + random() * 0.38
      dummy.position.set(x, scale * 0.3, z)
      dummy.rotation.set(random() * 3, random() * 3, random() * 3)
      dummy.scale.set(scale * (1 + random() * 0.6), scale * 0.7, scale)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [])

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#1a2420" flatShading roughness={0.9} />
    </instancedMesh>
  )
}

function Mountains() {
  const peaks = useMemo(() => {
    const random = seeded(3)
    return Array.from({ length: 9 }, (_, i) => ({
      x: -130 + i * 32 + (random() - 0.5) * 18,
      z: -150 - random() * 40,
      radius: 22 + random() * 18,
      height: 26 + random() * 30,
    }))
  }, [])
  const geometry = useMemo(() => new ConeGeometry(1, 1, 6), [])
  return (
    <group>
      {peaks.map((peak, i) => (
        <mesh
          key={i}
          geometry={geometry}
          position={[peak.x, peak.height / 2 - 2, peak.z]}
          scale={[peak.radius, peak.height, peak.radius]}
        >
          <meshStandardMaterial color="#0a1626" flatShading roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

function Moon() {
  return (
    <group position={[-38, 46, -140]}>
      <mesh>
        <sphereGeometry args={[4.2, 32, 16]} />
        <meshBasicMaterial color="#d6ecff" toneMapped={false} fog={false} />
      </mesh>
      <sprite scale={[38, 38, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#3BA4FF"
          transparent
          opacity={0.35}
          blending={AdditiveBlending}
          depthWrite={false}
          fog={false}
        />
      </sprite>
    </group>
  )
}

export default function Forest({ mobile, calm }: { mobile: boolean; calm: boolean }) {
  const sky = useMemo(() => skyMaterial(), [])
  return (
    <group>
      <mesh material={sky} scale={160} renderOrder={-1}>
        <sphereGeometry args={[1, 32, 16]} />
      </mesh>
      <Stars
        radius={110}
        depth={30}
        count={mobile ? 700 : 1400}
        factor={3.2}
        saturation={0}
        fade
        speed={calm ? 0 : 0.6}
      />
      <Moon />
      <Mountains />
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -40]}>
        <planeGeometry args={[320, 320]} />
        <meshStandardMaterial color="#07120d" roughness={1} />
      </mesh>
      <Trees count={mobile ? 110 : 190} />
      <Rocks />
    </group>
  )
}
