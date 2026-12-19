import { Line } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Points,
  QuadraticBezierCurve3,
  ShaderMaterial,
  Vector3,
} from 'three'
import type { Line2 } from 'three-stdlib'
import { kingdoms } from '../../data/content'
import { allStars, arc, BEACONS, constellations, type Point, type SkillStar } from '../../data/skillMap'
import Stage from '../Stage'
import { glowTexture, noise, seeded } from '../util'

type Half = readonly [number, number]
const toWorld = (point: Point, half: Half) => new Vector3(point[0] * half[0], point[1] * half[1], 0)

// Navy-to-green night sky with slow drifting green and blue clouds.
function Nebula({ width, height }: { width: number; height: number }) {
  const mesh = useRef<Mesh<PlaneGeometry, ShaderMaterial>>(null)
  const material = useMemo(
    () =>
      new ShaderMaterial({
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uAspect: { value: 1 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime, uAspect;
          varying vec2 vUv;
          ${noise}
          void main() {
            vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) * 2.4;
            float t = uTime * 0.025;
            float g = fbm(p * 0.8 + vec2(t, -t * 0.6));
            float b = fbm(p * 1.3 + vec2(-t * 0.7, t) + 4.0);
            vec3 horizon = vec3(0.047, 0.165, 0.133);
            vec3 abyss = vec3(0.027, 0.102, 0.2);
            vec3 top = vec3(0.008, 0.016, 0.024);
            vec3 col = mix(horizon, abyss, smoothstep(0.0, 0.32, vUv.y));
            col = mix(col, top, smoothstep(0.55, 1.0, vUv.y));
            col += vec3(0.17, 0.89, 0.5) * 0.11 * smoothstep(0.5, 0.86, g) * (1.1 - vUv.y * 0.6);
            col += vec3(0.23, 0.64, 1.0) * 0.1 * smoothstep(0.55, 0.9, b) * (0.4 + vUv.y);
            vec2 v = (vUv - 0.5) * vec2(1.0, 1.15);
            col *= 1.0 - 0.6 * dot(v, v);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    [],
  )

  useFrame((state) => {
    const uniforms = mesh.current?.material.uniforms
    if (!uniforms) return
    uniforms.uTime.value = state.clock.elapsedTime
    uniforms.uAspect.value = width / height
  })

  return (
    <mesh ref={mesh} position-z={-4} scale={[width, height, 1]} material={material}>
      <planeGeometry />
    </mesh>
  )
}

// Hundreds of faint twinkling stars at different depths; they drift a little
// with the pointer, the named stars do not (they sit under their buttons).
function Dust({ half, mobile, calm }: { half: Half; mobile: boolean; calm: boolean }) {
  const group = useRef<Group>(null)
  const points = useRef<Points<BufferGeometry, ShaderMaterial>>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const dpr = useThree((state) => state.viewport.dpr)

  const geometry = useMemo(() => {
    const random = seeded(11)
    const count = mobile ? 200 : 420
    const position = new Float32Array(count * 3)
    const size = new Float32Array(count)
    const phase = new Float32Array(count)
    const colour = new Float32Array(count * 3)
    const tints = [new Color('#dce8e1'), new Color('#9ed8ff'), new Color('#2be47f')]
    for (let i = 0; i < count; i++) {
      position.set([(random() * 2 - 1) * 9, (random() * 2 - 1) * 6, -0.5 - random() * 3], i * 3)
      size[i] = 1 + random() * random() * 3.2
      phase[i] = random()
      const tint = tints[random() < 0.7 ? 0 : random() < 0.6 ? 1 : 2]
      colour.set([tint.r, tint.g, tint.b], i * 3)
    }
    const buffer = new BufferGeometry()
    buffer.setAttribute('position', new BufferAttribute(position, 3))
    buffer.setAttribute('aSize', new BufferAttribute(size, 1))
    buffer.setAttribute('aPhase', new BufferAttribute(phase, 1))
    buffer.setAttribute('aColor', new BufferAttribute(colour, 3))
    return buffer
  }, [mobile])

  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uDpr: { value: 1 }, uTwinkle: { value: 1 } },
        vertexShader: /* glsl */ `
          attribute float aSize, aPhase;
          attribute vec3 aColor;
          uniform float uTime, uDpr, uTwinkle;
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            float twinkle = 0.65 + 0.35 * sin(uTime * (0.7 + aPhase * 1.8) + aPhase * 6.283) * uTwinkle;
            gl_PointSize = aSize * uDpr * (0.8 + 0.4 * twinkle);
            vColor = aColor;
            vAlpha = twinkle;
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            gl_FragColor = vec4(vColor, smoothstep(0.5, 0.05, d) * vAlpha);
          }
        `,
      }),
    [],
  )

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((state, delta) => {
    const uniforms = points.current?.material.uniforms
    if (uniforms) {
      uniforms.uTime.value = state.clock.elapsedTime
      uniforms.uDpr.value = dpr
      uniforms.uTwinkle.value = calm ? 0 : 1
    }
    const node = group.current
    if (!node || calm) return
    const ease = 1 - Math.exp(-delta * 2)
    node.position.x += (pointer.current.x * 0.22 - node.position.x) * ease
    node.position.y += (-pointer.current.y * 0.14 - node.position.y) * ease
  })

  return (
    <group ref={group} scale={[half[0] / 6, half[1] / 4, 1]}>
      <points ref={points} geometry={geometry} material={material} />
    </group>
  )
}

type StarLook = 'active' | 'kin' | 'dim' | 'rest'

// A named star: a coloured halo, a white core and, when active, a four-point flare.
function Star({
  star,
  at,
  tint,
  look,
  px,
  calm,
}: {
  star: SkillStar
  at: Vector3
  tint: string
  look: StarLook
  px: number
  calm: boolean
}) {
  const halo = useRef<Mesh<PlaneGeometry, MeshBasicMaterial>>(null)
  const core = useRef<Mesh>(null)
  const flare = useRef<Group>(null)
  const scale = useRef(1)
  const glow = useMemo(() => glowTexture(), [])
  const phase = useMemo(() => (star.id.length * 1.37) % 6.28, [star.id])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const target = look === 'active' ? 1.75 : look === 'kin' ? 1.15 : look === 'dim' ? 0.78 : 1
    scale.current += (target - scale.current) * (calm ? 1 : 1 - Math.exp(-delta * 9))
    const pulse = calm
      ? 1
      : star.growing
        ? 0.78 + 0.22 * Math.sin(t * 1.5 + phase)
        : 0.95 + 0.05 * Math.sin(t * 2.2 + phase)
    const s = scale.current
    if (halo.current) {
      halo.current.scale.setScalar(58 * px * s * pulse)
      halo.current.material.opacity = (star.growing ? 0.55 : 0.9) * (look === 'dim' ? 0.55 : 1)
    }
    core.current?.scale.setScalar((star.growing ? 8 : 11) * px * s)
    if (flare.current) {
      flare.current.visible = look === 'active'
      flare.current.rotation.z = calm ? 0.4 : t * 0.35
      flare.current.scale.setScalar(px * s)
    }
  })

  const additive = {
    map: glow,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
  }
  return (
    <group position={at}>
      <mesh ref={halo}>
        <planeGeometry />
        <meshBasicMaterial {...additive} color={tint} />
      </mesh>
      <mesh ref={core}>
        <planeGeometry />
        <meshBasicMaterial {...additive} color="#effff6" />
      </mesh>
      <group ref={flare} visible={false}>
        <mesh scale={[96, 5, 1]}>
          <planeGeometry />
          <meshBasicMaterial {...additive} color={tint} opacity={0.8} />
        </mesh>
        <mesh scale={[5, 96, 1]}>
          <planeGeometry />
          <meshBasicMaterial {...additive} color={tint} opacity={0.8} />
        </mesh>
      </group>
    </group>
  )
}

// A kingdom beacon on the horizon: an orb in the kingdom's colour.
function Beacon({
  at,
  colour,
  lit,
  px,
  calm,
}: {
  at: Vector3
  colour: string
  lit: boolean
  px: number
  calm: boolean
}) {
  const halo = useRef<Mesh<PlaneGeometry, MeshBasicMaterial>>(null)
  const level = useRef(0)
  const glow = useMemo(() => glowTexture(), [])

  useFrame((state, delta) => {
    level.current += ((lit ? 1 : 0) - level.current) * (calm ? 1 : 1 - Math.exp(-delta * 6))
    const pulse = calm ? 1 : 1 + 0.08 * Math.sin(state.clock.elapsedTime * 2.4)
    if (halo.current) {
      halo.current.scale.setScalar((44 + 40 * level.current) * px * pulse)
      halo.current.material.opacity = 0.55 + 0.45 * level.current
    }
  })

  return (
    <group position={at}>
      <mesh ref={halo}>
        <planeGeometry />
        <meshBasicMaterial
          map={glow}
          color={colour}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh scale={7 * px}>
        <circleGeometry args={[1, 24]} />
        <meshBasicMaterial color={colour} toneMapped={false} />
      </mesh>
    </group>
  )
}

// Light running from the active star down to a kingdom where the skill was used.
function Link({
  from,
  to,
  colour,
  half,
  px,
  calm,
}: {
  from: Point
  to: Point
  colour: string
  half: Half
  px: number
  calm: boolean
}) {
  const line = useRef<Line2>(null)
  const sparks = useRef<(Mesh | null)[]>([])
  const born = useRef<number | null>(null)
  const glow = useMemo(() => glowTexture(), [])
  const curve = useMemo(() => {
    const [a, c, b] = arc(from, to)
    return new QuadraticBezierCurve3(toWorld(a, half), toWorld(c, half), toWorld(b, half))
  }, [from, to, half])
  const points = useMemo(() => curve.getPoints(40), [curve])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    born.current ??= t
    const age = t - born.current
    if (line.current) line.current.material.opacity = calm ? 0.85 : Math.min(age * 3, 0.85)
    sparks.current.forEach((spark, i) => {
      if (!spark) return
      const u = calm ? 0.5 + i * 0.25 : (age * 0.5 + i * 0.5) % 1
      spark.position.copy(curve.getPoint(u))
    })
  })

  return (
    <>
      <Line
        ref={line}
        points={points}
        color={colour}
        lineWidth={2}
        transparent
        opacity={0}
        toneMapped={false}
      />
      {[0, 1].map((i) => (
        <mesh
          key={i}
          ref={(mesh) => {
            sparks.current[i] = mesh
          }}
          scale={24 * px}
        >
          <planeGeometry />
          <meshBasicMaterial
            map={glow}
            color={colour}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      ))}
    </>
  )
}

function Sky({ activeId, calm, mobile }: { activeId: string | null; calm: boolean; mobile: boolean }) {
  const size = useThree((state) => state.size)
  const viewport = useThree((state) => state.viewport)
  const mode = size.width / size.height < 1 ? 'tall' : 'wide'
  const half = useMemo<Half>(
    () => [viewport.width / 2, viewport.height / 2],
    [viewport.width, viewport.height],
  )
  const px = viewport.height / size.height
  const active = allStars.find((star) => star.id === activeId)

  const lookOf = (star: SkillStar): StarLook =>
    !active ? 'rest' : star === active ? 'active' : star.group === active.group ? 'kin' : 'dim'

  // The nebula sits 4 units behind the stars, so it must be 1.4x the view to fill it.
  return (
    <>
      <Nebula width={viewport.width * 1.45} height={viewport.height * 1.45} />
      <Dust half={half} mobile={mobile} calm={calm} />
      {constellations.map((group) => (
        <Line
          key={group.id}
          points={group.stars.map((star) => toWorld(star[mode], half))}
          color={group.tint}
          lineWidth={1.3}
          transparent
          opacity={active?.group === group.id ? 0.85 : active ? 0.18 : 0.34}
          dashed={group.growing}
          dashSize={0.09}
          gapSize={0.09}
          toneMapped={false}
        />
      ))}
      {constellations.flatMap((group) =>
        group.stars.map((star) => (
          <Star
            key={star.id}
            star={star}
            at={toWorld(star[mode], half)}
            tint={star.growing ? '#3BA4FF' : group.tint}
            look={lookOf(star)}
            px={px}
            calm={calm}
          />
        )),
      )}
      {kingdoms.map((kingdom) => (
        <Beacon
          key={kingdom.id}
          at={toWorld(BEACONS[kingdom.id][mode], half)}
          colour={kingdom.accent}
          lit={Boolean(active?.kingdoms.includes(kingdom.id))}
          px={px}
          calm={calm}
        />
      ))}
      {active?.kingdoms.map((id) => (
        <Link
          key={`${active.id}-${id}-${mode}`}
          from={active[mode]}
          to={BEACONS[id][mode]}
          colour={kingdoms.find((kingdom) => kingdom.id === id)!.accent}
          half={half}
          px={px}
          calm={calm}
        />
      ))}
    </>
  )
}

type Props = {
  activeId: string | null
  running: boolean
  calm: boolean
  mobile: boolean
  onReady(): void
  onFailed(): void
}

// The Arcane Forge's night sky in 3D. The named stars sit exactly where their
// buttons are on the page (the z = 0 plane fills the view), so pointer, touch
// and keyboard all work through ordinary buttons laid over the canvas.
export default function SkyScene({ activeId, running, calm, mobile, onReady, onFailed }: Props) {
  return (
    <Stage
      running={running}
      calm={calm}
      mobile={mobile}
      camera={{ fov: 40, position: [0, 0, 10], near: 0.1, far: 60 }}
      onReady={onReady}
      onFailed={onFailed}
    >
      <Sky activeId={activeId} calm={calm} mobile={mobile} />
    </Stage>
  )
}
