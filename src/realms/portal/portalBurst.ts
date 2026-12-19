import type { Engine, ISourceOptions } from '@tsparticles/engine'

// The burst of green and blue sparks when the portal opens (tsParticles).
// Loaded only once someone starts charging the portal.

let engine: Promise<Engine> | undefined

export function preloadBurst() {
  engine ??= Promise.all([import('@tsparticles/engine'), import('@tsparticles/slim')]).then(
    async ([{ tsParticles }, { loadSlim }]) => {
      await loadSlim(tsParticles)
      return tsParticles
    },
  )
  return engine
}

const OPTIONS: ISourceOptions = {
  fullScreen: { enable: false },
  background: { color: { value: 'transparent' } },
  detectRetina: true,
  fpsLimit: 60,
  particles: {
    number: { value: 0 },
    paint: { color: { value: ['#2BE47F', '#3BA4FF', '#9ED8FF', '#A3FF4F'] } },
    shape: { type: 'circle' },
    size: { value: { min: 1.5, max: 4.5 } },
    opacity: {
      value: 1,
      animation: { enable: true, speed: 0.9, startValue: 'max', destroy: 'min', sync: false },
    },
    life: { count: 1, duration: { value: { min: 0.9, max: 1.6 } } },
    move: {
      enable: true,
      direction: 'outside',
      speed: { min: 8, max: 26 },
      decay: 0.035,
      straight: true,
      outModes: 'destroy',
    },
  },
}

export async function burst(element: HTMLElement, count: number) {
  try {
    const tsParticles = await preloadBurst()
    const container = await tsParticles.load({ element, options: OPTIONS })
    if (!container) return
    const { width, height } = container.canvas.size
    const centre = { x: width / 2, y: height * 0.5 }
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2
      container.particles.addParticle({
        x: centre.x + Math.cos(angle) * 4,
        y: centre.y + Math.sin(angle) * 4,
      })
    }
    window.setTimeout(() => container.destroy(), 2200)
  } catch {
    // Sparks are decoration: if they fail, the portal still opens.
  }
}
