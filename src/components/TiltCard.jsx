import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'

const spring = { stiffness: 220, damping: 18, mass: 0.5 }

// A card that tilts in 3D toward the mouse, with an emerald glare that follows it.
export default function TiltCard({ children, className = '', max = 10, depth = 40 }) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)
  const rotateX = useSpring(useTransform(y, [0, 1], [max, -max]), spring)
  const rotateY = useSpring(useTransform(x, [0, 1], [-max, max]), spring)
  const glareX = useTransform(x, (v) => `${v * 100}%`)
  const glareY = useTransform(y, (v) => `${v * 100}%`)
  const glare = useMotionTemplate`radial-gradient(420px circle at ${glareX} ${glareY}, rgb(52 211 153 / 0.16), transparent 55%)`

  function handleMove(event) {
    if (reduce || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - rect.left) / rect.width)
    y.set((event.clientY - rect.top) / rect.height)
  }

  function handleLeave() {
    x.set(0.5)
    y.set(0.5)
  }

  return (
    <div className="h-full perspective-[1000px]">
      <motion.div
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{ rotateX, rotateY }}
        className={`group relative h-full rounded-2xl border border-white/10 bg-zinc-950/70 transition-colors duration-300 transform-3d hover:border-emerald-400/40 ${className}`}
      >
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: glare }}
        />
        <div className="relative h-full" style={{ transform: `translateZ(${depth}px)` }}>
          {children}
        </div>
      </motion.div>
    </div>
  )
}
