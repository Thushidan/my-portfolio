// True only for hardware-accelerated WebGL. Where the browser would draw in
// software (no GPU, a blocked driver, some virtual machines) 3D scenes would be
// slow and drain the battery, so those visitors keep the painted 2D versions.
export function webglAvailable() {
  try {
    const canvas = document.createElement('canvas')
    const options: WebGLContextAttributes = { failIfMajorPerformanceCaveat: true }
    const gl = canvas.getContext('webgl2', options) ?? canvas.getContext('webgl', options)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(gl)
  } catch {
    return false
  }
}

// Phones and tablets get lighter scenes: fewer particles, lower resolution.
export function isMobileDevice() {
  return window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
}
