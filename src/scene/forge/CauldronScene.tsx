import { Billboard } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import {
  AdditiveBlending,
  Color,
  DoubleSide,
  Group,
  InstancedMesh,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  Object3D,
  PlaneGeometry,
  PointLight,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
} from 'three'
import { INGREDIENTS, potionColour, type IngredientId } from '../../realms/forge/alchemy'
import Stage from '../Stage'
import { flameMaterial, glowTexture, noise, seeded } from '../util'

const SURFACE = 1.16 // height of the potion inside the cauldron
const BREW_COLOUR = new Color()
const DUMMY = new Object3D()
const FOAM = new Color('#d8fff0')

type Shared = {
  /** Ingredients that have hit the potion (they tint it only once they land). */
  landed: Set<IngredientId>
  /** Clock time of the latest splash, for the ripple. */
  splash: number
}

function Aim() {
  const get = useThree((state) => state.get)
  useLayoutEffect(() => {
    get().camera.lookAt(0, 0.82, 0)
  }, [get])
  return null
}

// Iron cauldron: a lathe for the body, a rolled rim, two handles and three legs.
function Cauldron() {
  const body = useMemo(() => {
    const profile = [
      [0, 0.32],
      [0.36, 0.34],
      [0.62, 0.42],
      [0.8, 0.58],
      [0.88, 0.78],
      [0.86, 0.98],
      [0.79, 1.12],
      [0.75, 1.2],
      [0.8, 1.26],
      [0.84, 1.3],
    ].map(([x, y]) => new Vector2(x, y))
    return new LatheGeometry(profile, 40)
  }, [])
  const iron = <meshStandardMaterial color="#1c2622" metalness={0.75} roughness={0.42} side={DoubleSide} />

  return (
    <group>
      <mesh geometry={body}>{iron}</mesh>
      <mesh position-y={1.3} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.83, 0.05, 10, 48]} />
        {iron}
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.9, 1.04, 0]} rotation-y={Math.PI / 2}>
          <torusGeometry args={[0.13, 0.028, 8, 20]} />
          {iron}
        </mesh>
      ))}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + Math.PI / 6
        return (
          <mesh key={i} position={[Math.cos(a) * 0.48, 0.18, Math.sin(a) * 0.48]}>
            <cylinderGeometry args={[0.05, 0.07, 0.38, 8]} />
            {iron}
          </mesh>
        )
      })}
    </group>
  )
}

// Stone ring, crossed logs and green flames under the pot.
function Hearth({ calm }: { calm: boolean }) {
  const stones = useRef<InstancedMesh>(null)
  const flames = useRef<(Mesh | null)[]>([])
  const light = useRef<PointLight>(null)
  const materials = useMemo(() => [0, 1, 2].map((i) => flameMaterial(i * 1.7 + 0.3)), [])

  useLayoutEffect(() => {
    const mesh = stones.current
    if (!mesh) return
    const random = seeded(5)
    const dummy = new Object3D()
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + random() * 0.2
      const r = 1.08 + random() * 0.08
      dummy.position.set(Math.cos(a) * r, 0.07, Math.sin(a) * r)
      dummy.rotation.set(random() * 3, random() * 3, random() * 3)
      dummy.scale.setScalar(0.14 + random() * 0.08)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [])

  useFrame((state) => {
    const t = calm ? 0.6 : state.clock.elapsedTime
    flames.current.forEach((flame) => {
      if (flame) (flame.material as ShaderMaterial).uniforms.uTime.value = t
    })
    if (light.current) light.current.intensity = calm ? 5 : 5 + Math.sin(t * 9) * 0.8 + Math.sin(t * 23) * 0.5
  })

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[2.4, 40]} />
        <meshStandardMaterial color="#07100c" roughness={1} />
      </mesh>
      <instancedMesh ref={stones} args={[undefined, undefined, 11]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#1d2925" flatShading roughness={0.9} />
      </instancedMesh>
      {[-0.4, 0.4].map((angle) => (
        <mesh key={angle} position-y={0.08} rotation={[0, angle, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.07, 1.4, 8]} />
          <meshStandardMaterial color="#2a1d12" roughness={0.95} />
        </mesh>
      ))}
      {[
        [0, 0.3, 0.05, 0.55, 0.8],
        [-0.22, 0.24, -0.08, 0.38, 0.55],
        [0.24, 0.24, 0.1, 0.4, 0.6],
      ].map(([x, y, z, w, h], i) => (
        <Billboard key={i} position={[x, y, z]}>
          <mesh
            ref={(mesh) => {
              flames.current[i] = mesh
            }}
            scale={[w, h, 1]}
            material={materials[i]}
          >
            <planeGeometry />
          </mesh>
        </Billboard>
      ))}
      <pointLight ref={light} position={[0, 0.35, 0]} color="#2BE47F" intensity={5} distance={4} decay={2} />
    </group>
  )
}

// The potion's surface: a swirl in the brew's colour, with a ripple after each splash.
function Potion({ done, brewRef, calm }: { done: boolean; brewRef: RefObject<Shared>; calm: boolean }) {
  const surface = useRef<Mesh<PlaneGeometry, ShaderMaterial>>(null)
  const halo = useRef<Mesh<PlaneGeometry, MeshBasicMaterial>>(null)
  const light = useRef<PointLight>(null)
  const level = useRef(0)
  const glow = useMemo(() => glowTexture(), [])
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColour: { value: new Color('#0e2a1f') },
          uLevel: { value: 0 },
          uRipple: { value: 9 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime, uLevel, uRipple;
          uniform vec3 uColour;
          varying vec2 vUv;
          ${noise}
          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float r = length(p);
            float a = atan(p.y, p.x) + r * 3.0 - uTime * 0.5;
            float n = fbm(vec2(cos(a), sin(a)) * r * 2.6 + uTime * 0.18);
            float ring = exp(-pow((r - uRipple * 0.8) * 10.0, 2.0)) * smoothstep(1.4, 0.0, uRipple);
            vec3 col = uColour * (0.35 + 0.9 * n) * (0.55 + uLevel * 0.9);
            col += vec3(0.85, 1.0, 0.92) * ring * 0.45;
            col *= smoothstep(1.02, 0.78, r) * 0.6 + 0.4;
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    [],
  )

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const landed = INGREDIENTS.filter((item) => brewRef.current.landed.has(item.id)).map((item) => item.id)
    const brewed = done && landed.length === INGREDIENTS.length
    const ease = calm ? 1 : 1 - Math.exp(-delta * 3)
    const uniforms = surface.current?.material.uniforms
    if (uniforms) {
      uniforms.uTime.value = calm ? 1 : t
      uniforms.uColour.value.lerp(BREW_COLOUR.set(potionColour(landed, brewed)), ease)
      uniforms.uRipple.value = calm ? 9 : t - brewRef.current.splash
    }
    level.current += ((brewed ? 1 : landed.length * 0.22) - level.current) * ease
    if (uniforms) uniforms.uLevel.value = level.current
    if (halo.current) {
      halo.current.material.color.copy(uniforms?.uColour.value ?? BREW_COLOUR)
      halo.current.material.opacity = 0.25 + level.current * 0.5
    }
    if (light.current) {
      light.current.color.copy(uniforms?.uColour.value ?? BREW_COLOUR)
      light.current.intensity = 1.5 + level.current * 7
    }
  })

  return (
    <group>
      <mesh ref={surface} position-y={SURFACE} rotation-x={-Math.PI / 2} material={material}>
        <circleGeometry args={[0.76, 48]} />
      </mesh>
      <Billboard position-y={SURFACE + 0.25}>
        <mesh ref={halo} scale={2.4}>
          <planeGeometry />
          <meshBasicMaterial
            map={glow}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      </Billboard>
      <pointLight ref={light} position={[0, SURFACE + 0.5, 0.2]} intensity={1.5} distance={5} decay={2} />
    </group>
  )
}

// Bubbles swelling and popping on the surface.
type Bubble = { x: number; z: number; born: number; life: number; size: number }

function Bubbles({
  done,
  brewRef,
  calm,
  mobile,
}: {
  done: boolean
  brewRef: RefObject<Shared>
  calm: boolean
  mobile: boolean
}) {
  const mesh = useRef<InstancedMesh<SphereGeometry, MeshBasicMaterial>>(null)
  const count = mobile ? 8 : 14
  const list = useRef<Bubble[] | null>(null)
  const random = useRef(seeded(9))
  const level = useRef(0)

  useFrame((state, delta) => {
    const node = mesh.current
    if (!node) return
    const t = state.clock.elapsedTime
    // Bubbles take the potion's colour, a little lighter, and only glow once it fills.
    const landed = INGREDIENTS.filter((item) => brewRef.current.landed.has(item.id)).map((item) => item.id)
    const brewed = done && landed.length === INGREDIENTS.length
    const ease = calm ? 1 : 1 - Math.exp(-delta * 3)
    level.current += ((brewed ? 1 : landed.length / 3) - level.current) * ease
    BREW_COLOUR.set(potionColour(landed, brewed)).lerp(FOAM, 0.25 + level.current * 0.2)
    node.material.color.lerp(BREW_COLOUR, ease)
    node.material.opacity = 0.35 + level.current * 0.4
    list.current ??= Array.from({ length: count }, () => ({
      x: 0,
      z: 0,
      born: -random.current() * 2,
      life: 1,
      size: 0,
    }))
    const grow = 0.6 + level.current * 0.4
    list.current.forEach((bubble, i) => {
      if (t - bubble.born > bubble.life) {
        const next = random.current
        const a = next() * Math.PI * 2
        const r = Math.sqrt(next()) * 0.6
        Object.assign(bubble, {
          x: Math.cos(a) * r,
          z: Math.sin(a) * r,
          born: t,
          life: 0.7 + next(),
          size: 0.02 + next() * 0.035,
        })
      }
      const p = calm ? 0.5 : (t - bubble.born) / bubble.life
      const size = bubble.size * grow * Math.sin(Math.min(p, 1) * Math.PI)
      // Domes that swell out of the surface and pop, rather than balls floating above it.
      DUMMY.position.set(bubble.x, SURFACE, bubble.z)
      DUMMY.rotation.set(0, 0, 0)
      DUMMY.scale.set(size, size * 0.7, size)
      DUMMY.updateMatrix()
      node.setMatrixAt(i, DUMMY.matrix)
    })
    node.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshBasicMaterial color="#0e2a1f" transparent opacity={0.35} depthWrite={false} toneMapped={false} />
    </instancedMesh>
  )
}

// Wisps of coloured steam rising from the brew.
function Steam({ calm, mobile }: { calm: boolean; mobile: boolean }) {
  const group = useRef<Group>(null)
  const glow = useMemo(() => glowTexture(), [])
  const wisps = useMemo(() => {
    const random = seeded(3)
    return Array.from({ length: mobile ? 5 : 8 }, () => ({
      x: (random() - 0.5) * 0.9,
      z: (random() - 0.5) * 0.6,
      phase: random(),
    }))
  }, [mobile])

  useFrame((state) => {
    const node = group.current
    if (!node || calm) return
    const t = state.clock.elapsedTime
    node.children.forEach((child, i) => {
      const wisp = wisps[i]
      const p = (t * 0.22 + wisp.phase) % 1
      child.position.set(wisp.x + Math.sin(t + i) * 0.08, SURFACE + 0.1 + p * 1.3, wisp.z)
      child.scale.setScalar(0.35 + p * 0.7)
      const material = (child as Mesh<PlaneGeometry, MeshBasicMaterial>).material
      material.opacity = Math.sin(p * Math.PI) * 0.16
      child.quaternion.copy(state.camera.quaternion)
    })
  })

  return (
    <group ref={group}>
      {wisps.map((wisp, i) => (
        <mesh key={i} position={[wisp.x, SURFACE + 0.5, wisp.z]}>
          <planeGeometry />
          <meshBasicMaterial
            map={glow}
            color="#9ed8ff"
            transparent
            opacity={calm ? 0.08 : 0}
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  )
}

// An ingredient falling into the pot; it tints the potion when it lands.
function Drop({ id, brewRef, calm }: { id: IngredientId; brewRef: RefObject<Shared>; calm: boolean }) {
  const group = useRef<Group>(null)
  const born = useRef<number | null>(null)
  const colour = INGREDIENTS.find((item) => item.id === id)!.colour

  useFrame((state) => {
    const node = group.current
    if (!node) return
    const t = state.clock.elapsedTime
    born.current ??= t
    const p = calm ? 1 : Math.min((t - born.current) / 0.75, 1)
    node.position.y = 3.1 + (SURFACE - 3.1) * p * p
    node.rotation.set(p * 2.4, p * 3.1, p * 1.2)
    node.visible = p < 1
    if (p >= 1 && !brewRef.current.landed.has(id)) {
      brewRef.current.landed.add(id)
      brewRef.current.splash = t
      state.invalidate() // calm mode: one more frame so the potion takes the colour
    }
  })

  const glowing = <meshBasicMaterial color={colour} toneMapped={false} />
  return (
    <group ref={group} position-y={3.1}>
      {id === 'frame' &&
        [
          [0, 0.17, 0.36, 0.03],
          [0, -0.17, 0.36, 0.03],
          [0.17, 0, 0.03, 0.36],
          [-0.17, 0, 0.03, 0.36],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0]}>
            <boxGeometry args={[w, h, 0.03]} />
            {glowing}
          </mesh>
        ))}
      {id === 'tokens' &&
        ['#2BE47F', '#3BA4FF', '#9ED8FF'].map((tint, i) => {
          const a = (i / 3) * Math.PI * 2
          return (
            <mesh key={tint} position={[Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0]}>
              <sphereGeometry args={[0.075, 12, 10]} />
              <meshBasicMaterial color={tint} toneMapped={false} />
            </mesh>
          )
        })}
      {id === 'type' &&
        [0.36, 0.26, 0.18].map((w, i) => (
          <mesh key={w} position={[0, 0.12 - i * 0.12, 0]}>
            <boxGeometry args={[w, 0.07, 0.05]} />
            {glowing}
          </mesh>
        ))}
    </group>
  )
}

// The finished brew: a puff of smoke and a burst of sparks.
function Puff({ calm }: { calm: boolean }) {
  const group = useRef<Group>(null)
  const born = useRef<number | null>(null)
  const glow = useMemo(() => glowTexture(), [])
  const parts = useMemo(() => {
    const random = seeded(21)
    return Array.from({ length: 16 }, (_, i) => ({
      spark: i % 2 === 1,
      dir: [(random() - 0.5) * 1.6, 0.8 + random() * 1.6, (random() - 0.5) * 1.2] as const,
    }))
  }, [])

  useFrame((state) => {
    const node = group.current
    if (!node) return
    const t = state.clock.elapsedTime
    born.current ??= t
    const p = calm ? 1 : Math.min((t - born.current) / 1.8, 1)
    node.visible = p < 1
    node.children.forEach((child, i) => {
      const part = parts[i]
      const reach = 1 - (1 - p) ** 3
      child.position.set(part.dir[0] * reach, SURFACE + part.dir[1] * reach, part.dir[2] * reach)
      child.scale.setScalar(part.spark ? 0.12 : 0.5 + p * 1.6)
      child.quaternion.copy(state.camera.quaternion)
      const material = (child as Mesh<PlaneGeometry, MeshBasicMaterial>).material
      material.opacity = (1 - p) * (part.spark ? 1 : 0.45)
    })
  })

  return (
    <group ref={group}>
      {parts.map((part, i) => (
        <mesh key={i}>
          <planeGeometry />
          <meshBasicMaterial
            map={glow}
            color={part.spark ? '#A3FF4F' : '#7fa596'}
            transparent
            depthWrite={false}
            blending={part.spark ? AdditiveBlending : NormalBlending}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}

function Brew({
  added,
  done,
  calm,
  mobile,
}: {
  added: IngredientId[]
  done: boolean
  calm: boolean
  mobile: boolean
}) {
  const brewRef = useRef<Shared>({ landed: new Set(), splash: -9 })

  // Brewing again empties the pot.
  useLayoutEffect(() => {
    if (added.length === 0) brewRef.current.landed.clear()
  }, [added.length])

  return (
    <>
      <Aim />
      <hemisphereLight args={['#2a5480', '#08140e', 1.1]} />
      <directionalLight position={[3, 5, 4]} color="#9ED8FF" intensity={0.8} />
      <Hearth calm={calm} />
      <Cauldron />
      <Potion done={done} brewRef={brewRef} calm={calm} />
      <Bubbles done={done} brewRef={brewRef} calm={calm} mobile={mobile} />
      <Steam calm={calm} mobile={mobile} />
      {added.map((id) => (
        <Drop key={id} id={id} brewRef={brewRef} calm={calm} />
      ))}
      {done && <Puff calm={calm} />}
    </>
  )
}

type Props = {
  added: IngredientId[]
  done: boolean
  running: boolean
  calm: boolean
  mobile: boolean
  onReady(): void
  onFailed(): void
}

// The Design Alchemy cauldron in 3D. Ingredients are added from the page (drag,
// click or keyboard); this scene only shows them falling in and the brew changing.
export default function CauldronScene({ added, done, running, calm, mobile, onReady, onFailed }: Props) {
  return (
    <Stage
      running={running}
      calm={calm}
      mobile={mobile}
      camera={{ fov: 36, position: [0, 2.5, 4.4], near: 0.1, far: 40 }}
      onReady={onReady}
      onFailed={onFailed}
    >
      <Brew added={added} done={done} calm={calm} mobile={mobile} />
    </Stage>
  )
}
