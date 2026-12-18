import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from 'framer-motion'
import { Code2, Database, GitBranch, Hand, Layers, Palette, PenTool } from 'lucide-react'
import { useRef } from 'react'
import { useNovaEvent } from '../lib/novaEvents'

const FACES = [
  { icon: Code2, label: 'React', transform: 'rotateY(0deg)' },
  { icon: PenTool, label: 'UI / UX', transform: 'rotateY(90deg)' },
  { icon: Palette, label: 'Design systems', transform: 'rotateY(180deg)' },
  { icon: Layers, label: 'Tailwind CSS', transform: 'rotateY(-90deg)' },
  { icon: Database, label: 'Data', transform: 'rotateX(90deg)' },
  { icon: GitBranch, label: 'Git', transform: 'rotateX(-90deg)' },
]

// A holographic skill cube. It spins on its own; drag it to spin it yourself.
export default function Cube3D() {
  const reduce = useReducedMotion()
  const rotateX = useMotionValue(-22)
  const rotateY = useMotionValue(35)
  const dragging = useRef(false)
  const spin = useRef(0)

  useNovaEvent('spin-cube', () => {
    spin.current = 16
  })

  useAnimationFrame((_, delta) => {
    if (dragging.current) return
    spin.current *= 0.95
    const drift = reduce ? 0 : delta * 0.014
    if (drift === 0 && Math.abs(spin.current) < 0.01) return
    rotateY.set(rotateY.get() + drift + spin.current)
  })

  return (
    <div className="flex flex-col items-center">
      <motion.div
        role="img"
        aria-label="A spinning 3D cube listing core skills: React, UI/UX, design systems, Tailwind CSS, data and Git"
        data-cursor
        className="relative flex size-[300px] cursor-grab touch-pan-y items-center justify-center select-none perspective-[1100px] active:cursor-grabbing sm:size-[400px] lg:touch-none"
        onPanStart={() => {
          dragging.current = true
        }}
        onPan={(_, info) => {
          rotateY.set(rotateY.get() + info.delta.x * 0.5)
          rotateX.set(rotateX.get() - info.delta.y * 0.5)
        }}
        onPanEnd={(_, info) => {
          dragging.current = false
          spin.current = info.velocity.x * 0.003
        }}
      >
        <div aria-hidden className="absolute size-1/2 rounded-full bg-emerald-500/25 blur-3xl" />

        <div aria-hidden className="absolute inset-0 flex items-center justify-center transform-3d">
          <motion.div
            className="absolute size-[94%] rounded-full border border-emerald-400/30"
            style={{ rotateX: 74 }}
            animate={{ rotateZ: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          >
            <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-emerald-300 shadow-[0_0_14px_4px_rgb(52_211_153/0.7)]" />
          </motion.div>
          <motion.div
            className="absolute size-[80%] rounded-full border border-dashed border-emerald-400/20"
            style={{ rotateX: 18, rotateY: 66 }}
            animate={{ rotateZ: -360 }}
            transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
          >
            <span className="absolute top-1/2 -right-1 size-1.5 -translate-y-1/2 rounded-full bg-emerald-200 shadow-[0_0_10px_3px_rgb(52_211_153/0.6)]" />
          </motion.div>
        </div>

        <motion.div
          className="relative size-[160px] transform-3d [--half:80px] sm:size-[200px] sm:[--half:100px]"
          style={{ rotateX, rotateY }}
        >
          {FACES.map(({ icon: Icon, label, transform }) => (
            <div
              key={label}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl border border-emerald-400/45 bg-black/70 shadow-[inset_0_0_42px_rgb(52_211_153/0.2),0_0_24px_rgb(52_211_153/0.1)]"
              style={{ transform: `${transform} translateZ(var(--half))` }}
            >
              <Icon className="size-9 text-emerald-300 sm:size-11" strokeWidth={1.4} />
              <span className="font-mono text-[10px] tracking-[0.2em] text-emerald-100/80 uppercase sm:text-[11px]">
                {label}
              </span>
            </div>
          ))}
        </motion.div>
      </motion.div>

      <p className="flex items-center gap-2 font-mono text-xs text-zinc-500">
        <Hand className="size-3.5" aria-hidden />
        drag the cube to spin it
      </p>
    </div>
  )
}
