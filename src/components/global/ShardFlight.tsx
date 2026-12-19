import { motion } from 'framer-motion'
import { useFx } from '../../store/useFx'

// A freshly found rune shard flies from where it was earned to its slot in the
// tracker (top left), then the slot lights up. Skipped with reduced motion.
export default function ShardFlight() {
  const flight = useFx((state) => state.flight)
  const landed = useFx((state) => state.landed)
  if (!flight) return null

  const slot = document.querySelector(`[data-shard-slot="${flight.realm}"]`)?.getBoundingClientRect()
  const to = slot ? { x: slot.left + slot.width / 2, y: slot.top + slot.height / 2 } : { x: 40, y: 40 }
  const { from } = flight
  // An arc: up and over towards the tracker.
  const peak = { x: (from.x + to.x) / 2 + 60, y: Math.min(from.y, to.y) - 120 }

  return (
    <motion.div
      key={flight.id}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[60]"
      initial={{ x: from.x, y: from.y, scale: 0.4, opacity: 0 }}
      animate={{
        x: [from.x, peak.x, to.x],
        y: [from.y, peak.y, to.y],
        scale: [0.4, 1.6, 0.9],
        opacity: [0, 1, 1],
        rotate: [0, 200, 405],
      }}
      transition={{ duration: 1.1, ease: 'easeInOut', times: [0, 0.45, 1] }}
      onAnimationComplete={landed}
    >
      <span className="block size-7 -translate-x-1/2 -translate-y-1/2 rounded-md border border-toxic bg-venom shadow-[0_0_30px_8px_rgb(163_255_79/0.55),0_0_60px_16px_rgb(59_164_255/0.35)]" />
    </motion.div>
  )
}
