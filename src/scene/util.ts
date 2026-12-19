import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  ShaderMaterial,
  DoubleSide,
  BackSide,
  SRGBColorSpace,
} from 'three'

// Seeded random numbers: the forest, rocks and stones are the same on every visit.
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Palette ("Dark Arcane") in linear-ready Color objects.
export const palette = {
  void: new Color('#030504'),
  obsidian: new Color('#0A0F0D'),
  moss: new Color('#0F3D2B'),
  venom: new Color('#2BE47F'),
  toxic: new Color('#A3FF4F'),
  abyss: new Color('#071A33'),
  spectral: new Color('#3BA4FF'),
  frost: new Color('#9ED8FF'),
}

// A soft round glow, used for halos around flames, runes and the moon.
let glow: CanvasTexture | undefined
export function glowTexture() {
  if (glow) return glow
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.25, 'rgba(255,255,255,0.45)')
  gradient.addColorStop(0.6, 'rgba(255,255,255,0.08)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  glow = new CanvasTexture(canvas)
  glow.colorSpace = SRGBColorSpace
  return glow
}

export const noise = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * vnoise(p); p *= 2.03; a *= 0.5; }
    return v;
  }
`

// Night sky dome: green glow on the horizon fading through navy into black.
export function skyMaterial() {
  return new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uHorizon: { value: new Color('#0c2a22') },
      uMid: { value: palette.abyss.clone() },
      uTop: { value: new Color('#010203') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uHorizon, uMid, uTop;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(-0.02, 0.22, h));
        col = mix(col, uTop, smoothstep(0.25, 0.85, h));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
}

// The swirling surface inside the portal arch; brighter as the portal charges.
export function portalMaterial() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uCharge: { value: 0 },
      uGreen: { value: palette.venom.clone() },
      uBlue: { value: palette.spectral.clone() },
    },
    vertexShader: /* glsl */ `
      varying vec2 vPos;
      void main() {
        vPos = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uCharge;
      uniform vec3 uGreen, uBlue;
      varying vec2 vPos;
      ${noise}
      void main() {
        vec2 p = (vPos - vec2(0.0, 1.8)) / vec2(1.25, 1.45);
        float r = length(p);
        float a = atan(p.y, p.x);
        float swirl = a * 2.0 + r * 6.0 - uTime * (0.6 + uCharge * 2.4);
        float n = fbm(vec2(cos(swirl), sin(swirl)) * 1.6 + r * 3.0 + uTime * 0.15);
        vec3 col = mix(uBlue, uGreen, smoothstep(0.35, 0.75, n));
        float core = smoothstep(1.0, 0.0, r) * (0.35 + uCharge * 1.4);
        float alpha = (0.16 + uCharge * 0.7) * (0.45 + n) * smoothstep(1.15, 0.35, r) + core * 0.25;
        gl_FragColor = vec4(col * (0.8 + uCharge * 1.6), clamp(alpha, 0.0, 1.0));
      }
    `,
  })
}

// Spectral flame on a camera-facing plane: white-green core, blue edges.
export function flameMaterial(seed: number) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSeed: { value: seed },
      uCore: { value: new Color('#d9ffe9') },
      uGreen: { value: palette.venom.clone() },
      uBlue: { value: palette.spectral.clone() },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uSeed;
      uniform vec3 uCore, uGreen, uBlue;
      varying vec2 vUv;
      ${noise}
      void main() {
        float t = uTime * 1.6 + uSeed * 10.0;
        float n = fbm(vec2(vUv.x * 3.0 + uSeed, vUv.y * 2.2 - t));
        float x = vUv.x - 0.5 + (n - 0.5) * 0.35 * vUv.y;
        float width = mix(0.34, 0.02, pow(vUv.y, 0.8));
        float body = smoothstep(width, width * 0.15, abs(x));
        float height = smoothstep(1.0, 0.25, vUv.y + (n - 0.5) * 0.45);
        float f = body * height * smoothstep(0.0, 0.08, vUv.y);
        vec3 col = mix(uBlue, uGreen, smoothstep(0.08, 0.45, f));
        col = mix(col, uCore, smoothstep(0.6, 0.95, f));
        gl_FragColor = vec4(col * 1.7, f);
      }
    `,
  })
}
