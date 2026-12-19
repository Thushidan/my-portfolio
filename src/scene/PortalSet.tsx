import { Line, Sparkles } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  Color,
  InstancedMesh,
  MathUtils,
  Mesh,
  Object3D,
  PointLight,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  Sprite,
  Vector3,
} from 'three'
import type { Line2, LineSegments2 } from 'three-stdlib'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { RUNE_ORDER, RUNE_PATHS } from '../components/ui/runes'
import { PORTAL_SET, live, useScene } from './sceneBus'
import { glowTexture, palette, portalMaterial, seeded } from './util'

// Arch dimensions (world units ≈ metres).
const SPRING = 2.0 // where the pillars meet the curve
const CENTRE = 1.55 // radius of the stones' centre line
const INNER = 1.25 // half-width of the opening
const BASE = 0.35 // top of the steps
const FACE = 0.37 // front face of the stones

type Block = { x: number; y: number; rot: number; size: [number, number, number] }

function archBlocks(): Block[] {
  const random = seeded(11)
  const jitter = (amount: number) => (random() - 0.5) * amount
  const blocks: Block[] = []
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      blocks.push({
        x: side * CENTRE + jitter(0.05),
        y: BASE + 0.21 + i * 0.42,
        rot: jitter(0.05) + (side === 1 && i === 1 ? 0.07 : 0), // a cracked, shifted stone
        size: [0.62 + jitter(0.08), 0.4, 0.74 + jitter(0.06)],
      })
    }
  }
  for (let k = 0; k < 9; k++) {
    const angle = Math.PI - ((k + 0.5) * Math.PI) / 9
    const keystone = k === 4
    const slipped = k === 2 ? 0.06 : 0
    blocks.push({
      x: Math.cos(angle) * (CENTRE + slipped),
      y: SPRING + Math.sin(angle) * (CENTRE + slipped),
      rot: angle - Math.PI / 2 + (k === 2 ? 0.09 : jitter(0.03)),
      size: keystone ? [0.58, 0.82, 0.84] : [0.5, 0.62 + jitter(0.06), 0.72 + jitter(0.06)],
    })
  }
  return blocks
}

function ArchStones() {
  const ref = useRef<InstancedMesh>(null)
  const blocks = useMemo(() => archBlocks(), [])
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const dummy = new Object3D()
    blocks.forEach((block, i) => {
      dummy.position.set(block.x, block.y, 0)
      dummy.rotation.set(0, 0, block.rot)
      dummy.scale.set(...block.size)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [blocks])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, blocks.length]}>
      <boxGeometry />
      <meshStandardMaterial color="#1e2a26" flatShading roughness={0.75} metalness={0.15} />
    </instancedMesh>
  )
}

// Where each rune sits on the arch face: two per pillar, four along the curve.
const RUNE_SPOTS: [number, number][] = [
  [-CENTRE, 0.9],
  [-CENTRE, 1.62],
  ...[150, 112, 68, 30].map((deg): [number, number] => {
    const a = MathUtils.degToRad(deg)
    return [Math.cos(a) * CENTRE, SPRING + Math.sin(a) * CENTRE]
  }),
  [CENTRE, 1.62],
  [CENTRE, 0.9],
]

// Rune SVG paths → line segments in 3D (pairs of points).
function runeSegments(path: string, size: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${path}"/></svg>`
  const scale = size / 24
  const segments: Vector3[] = []
  for (const shapePath of new SVGLoader().parse(svg).paths) {
    for (const subPath of shapePath.subPaths) {
      const points = subPath.getPoints(10)
      for (let i = 1; i < points.length; i++) {
        for (const p of [points[i - 1], points[i]])
          segments.push(new Vector3((p.x - 12) * scale, (12 - p.y) * scale, 0))
      }
    }
  }
  return segments
}

const DIM = new Color('#1c4632')
const LIT = new Color('#8dffc4')

function Runes({ calm }: { calm: boolean }) {
  const segments = useMemo(() => RUNE_ORDER.map((rune) => runeSegments(RUNE_PATHS[rune], 0.36)), [])
  const lines = useRef<(LineSegments2 | null)[]>([])
  const halos = useRef<(Sprite | null)[]>([])
  const glow = useMemo(() => glowTexture(), [])

  useFrame((_, delta) => {
    const lit = live.charge * RUNE_ORDER.length
    lines.current.forEach((line, i) => {
      if (!line) return
      const on = lit > i + 0.1 ? 1 : 0
      const material = line.material
      material.color.lerp(on ? LIT : DIM, calm ? 1 : 1 - Math.exp(-delta * 10))
      const halo = halos.current[i]
      if (halo)
        halo.material.opacity = MathUtils.damp(halo.material.opacity, on * 0.75, calm ? Infinity : 8, delta)
    })
  })

  return (
    <group>
      {segments.map((points, i) => (
        <group key={RUNE_ORDER[i]} position={[RUNE_SPOTS[i][0], RUNE_SPOTS[i][1], FACE + 0.02]}>
          <Line
            ref={(line: LineSegments2 | null) => {
              lines.current[i] = line
            }}
            points={points}
            segments
            color={DIM}
            lineWidth={2.2}
            toneMapped={false}
          />
          <sprite
            ref={(sprite: Sprite | null) => {
              halos.current[i] = sprite
            }}
            scale={[0.9, 0.9, 1]}
          >
            <spriteMaterial
              map={glow}
              color={palette.venom}
              transparent
              opacity={0}
              blending={AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        </group>
      ))}
    </group>
  )
}

// Glowing cracks running through a few stones; they brighten with the charge.
const CRACKS: [number, number, number][][] = [
  [
    [-1.42, 0.62, FACE],
    [-1.5, 0.8, FACE],
    [-1.4, 0.95, FACE],
    [-1.56, 1.18, FACE],
  ],
  [
    [1.36, 1.24, FACE],
    [1.48, 1.36, FACE],
    [1.42, 1.5, FACE],
  ],
  [
    [-0.85, 3.12, FACE + 0.03],
    [-0.74, 3.22, FACE + 0.03],
    [-0.8, 3.36, FACE + 0.03],
  ],
]

function Cracks() {
  const refs = useRef<(Line2 | null)[]>([])
  useFrame(() => {
    for (const line of refs.current) if (line) line.material.opacity = 0.2 + live.charge * 0.8
  })
  return CRACKS.map((points, i) => (
    <Line
      key={i}
      ref={(line: Line2 | null) => {
        refs.current[i] = line
      }}
      points={points}
      color={palette.venom}
      lineWidth={1.6}
      transparent
      opacity={0.2}
      toneMapped={false}
    />
  ))
}

function openingShape() {
  const shape = new Shape()
  shape.moveTo(-INNER, BASE)
  shape.lineTo(-INNER, SPRING)
  shape.absarc(0, SPRING, INNER, Math.PI, 0, true)
  shape.lineTo(INNER, BASE)
  shape.closePath()
  return new ShapeGeometry(shape, 32)
}

// Blue lightning that crackles around the arch while the portal opens.
function jagged(random: () => number, from: Vector3, to: Vector3) {
  let points = [from, to]
  for (let pass = 0; pass < 4; pass++) {
    const next: Vector3[] = [points[0]]
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1]
      const b = points[i]
      const mid = a.clone().lerp(b, 0.5)
      const spread = a.distanceTo(b) * 0.28
      mid.x += (random() - 0.5) * spread
      mid.y += (random() - 0.5) * spread
      next.push(mid, b)
    }
    points = next
  }
  return points.flatMap((p) => [p.x, p.y, p.z])
}

const BOLTS: [Vector3, Vector3][] = [
  [new Vector3(0, 3.6, 0.5), new Vector3(-2.6, 0.6, 0.6)],
  [new Vector3(0, 3.6, 0.5), new Vector3(2.4, 1.2, 0.6)],
  [new Vector3(-1.1, 3.1, 0.5), new Vector3(0.6, 0.5, 0.6)],
]

function Lightning() {
  const refs = useRef<(Line2 | null)[]>([])
  const random = useMemo(() => seeded(99), [])
  const clock = useRef({ next: 0 })
  useFrame((state) => {
    const opening = useScene.getState().phase === 'opening'
    const t = state.clock.elapsedTime
    refs.current.forEach((line, i) => {
      if (!line) return
      line.visible = opening && random() > 0.35
      if (line.visible && t > clock.current.next) {
        const [from, to] = BOLTS[i]
        line.geometry.setPositions(jagged(random, from, to))
      }
    })
    if (t > clock.current.next) clock.current.next = t + 0.07
  })
  return BOLTS.map(([from, to], i) => (
    <Line
      key={i}
      ref={(line: Line2 | null) => {
        refs.current[i] = line
      }}
      points={[from, to]}
      color={palette.frost}
      lineWidth={2.4}
      toneMapped={false}
      visible={false}
    />
  ))
}

type Props = { visible: boolean; mobile: boolean; calm: boolean }

export default function PortalSet({ visible, mobile, calm }: Props) {
  const surface = useMemo(() => portalMaterial(), [])
  const opening = useMemo(() => openingShape(), [])
  const light = useRef<PointLight>(null)
  const portal = useRef<Mesh>(null)
  const charge = useRef(0)

  useFrame((state, delta) => {
    if (!visible) return
    const flying = useScene.getState().phase === 'opening'
    charge.current = MathUtils.damp(charge.current, flying ? 1.6 : live.charge, calm ? Infinity : 6, delta)
    const material = portal.current?.material as ShaderMaterial | undefined
    if (material) {
      material.uniforms.uTime.value = state.clock.elapsedTime
      material.uniforms.uCharge.value = charge.current
    }
    if (light.current) light.current.intensity = 3 + charge.current * 26
  })

  return (
    <group name={PORTAL_SET} visible={visible}>
      <mesh position={[0, 0.09, 0]}>
        <boxGeometry args={[4.9, 0.18, 2.3]} />
        <meshStandardMaterial color="#0e1513" flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.265, 0]}>
        <boxGeometry args={[4.1, 0.17, 1.7]} />
        <meshStandardMaterial color="#111a17" flatShading roughness={0.85} />
      </mesh>
      <ArchStones />
      <Runes calm={calm} />
      <Cracks />
      <mesh ref={portal} geometry={opening} material={surface} />
      <Lightning />
      <pointLight
        ref={light}
        position={[0, 1.7, 0.9]}
        color={palette.venom}
        intensity={3}
        distance={14}
        decay={2}
      />
      {!calm && (
        <>
          <Sparkles
            count={mobile ? 14 : 26}
            scale={[9, 4, 7]}
            position={[0, 2, 1.5]}
            size={5}
            speed={0.35}
            color="#2BE47F"
          />
          <Sparkles
            count={mobile ? 12 : 22}
            scale={[10, 5, 8]}
            position={[0, 2.4, 0]}
            size={4}
            speed={0.3}
            color="#3BA4FF"
          />
        </>
      )}
    </group>
  )
}
