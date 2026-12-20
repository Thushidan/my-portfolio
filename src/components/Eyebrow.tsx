import { motion } from 'framer-motion'
import { pad } from '../data/sections'
import { draw, fadeUp } from '../lib/motion'

// "(02) —— About me": the small line above each view's heading.
export default function Eyebrow({ index, children }: { index: number; children: string }) {
  return (
    <motion.p variants={fadeUp} className="label mb-5 flex items-center gap-3 text-smoke">
      <span className="text-ember tabular-nums">({pad(index)})</span>
      <motion.span variants={draw} aria-hidden className="h-px w-10 origin-left bg-ember/70" />
      {children}
    </motion.p>
  )
}
