import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { useEffect, useRef } from 'react'

const MOUTH = [
  [3, 9, 4, 11, 3],
  [5, 12, 6, 8, 5],
  [3, 7, 11, 5, 3],
  [5, 10, 4, 9, 5],
  [3, 8, 5, 10, 3],
]

const glow = 'shadow-[0_0_14px_3px_rgb(52_211_153/0.7)]'

function Eye({ happy, reduce }) {
  if (happy) {
    return <span className="mb-1 h-3 w-5 rounded-t-full border-x-[3px] border-t-[3px] border-emerald-300" />
  }
  return (
    <motion.span
      className={`h-7 w-[18px] rounded-full bg-emerald-300 ${glow}`}
      animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1] }}
      transition={{ duration: 4, times: [0, 0.92, 0.96, 1], repeat: Infinity }}
    />
  )
}

// Nova: an original hovering robot drawn with HTML and animated with Framer Motion.
// Designed at 160x200 and scaled with `scale`. Its eyes follow the pointer.
export default function Bot({ scale = 1, talking = false, waving = false, happy = false }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const lookX = useMotionValue(0)
  const lookY = useMotionValue(0)
  const eyeX = useSpring(lookX, { stiffness: 150, damping: 15 })
  const eyeY = useSpring(lookY, { stiffness: 150, damping: 15 })

  useEffect(() => {
    const onMove = (event) => {
      const rect = ref.current?.getBoundingClientRect()
      if (!rect) return
      const dx = (event.clientX - (rect.left + rect.width / 2)) / window.innerWidth
      const dy = (event.clientY - (rect.top + rect.height / 3)) / window.innerHeight
      lookX.set(Math.max(-1, Math.min(1, dx * 2.4)) * 9)
      lookY.set(Math.max(-1, Math.min(1, dy * 2.4)) * 6)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [lookX, lookY])

  return (
    <div ref={ref} aria-hidden className="relative" style={{ width: 160 * scale, height: 200 * scale }}>
      <div className="absolute top-0 left-0 h-[200px] w-[160px] origin-top-left" style={{ transform: `scale(${scale})` }}>
        <motion.div
          className="absolute inset-0"
          animate={reduce ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Antenna */}
          <div className="absolute top-0 left-1/2 flex -translate-x-1/2 flex-col items-center">
            <motion.span
              className="size-3.5 rounded-full bg-emerald-300 shadow-[0_0_16px_5px_rgb(52_211_153/0.7)]"
              animate={{ opacity: talking ? [1, 0.3, 1] : [1, 0.55, 1] }}
              transition={{ duration: talking ? 0.4 : 2, repeat: Infinity }}
            />
            <span className="h-6 w-[3px] rounded-full bg-linear-to-b from-emerald-300/80 to-zinc-700" />
          </div>

          {/* Head */}
          <div className="absolute top-[30px] left-[14px] h-[100px] w-[132px] rounded-[38px] border border-emerald-300/40 bg-linear-to-b from-zinc-700 via-zinc-900 to-black shadow-[0_0_40px_rgb(52_211_153/0.25),inset_0_2px_0_rgb(255_255_255/0.12)]">
            <span className={`absolute top-[34px] -left-[9px] h-8 w-[9px] rounded-l-lg bg-emerald-400/80 ${glow}`} />
            <span className={`absolute top-[34px] -right-[9px] h-8 w-[9px] rounded-r-lg bg-emerald-400/80 ${glow}`} />

            {/* Visor */}
            <div className="absolute inset-[10px] overflow-hidden rounded-[28px] border border-emerald-400/30 bg-black shadow-[inset_0_0_24px_rgb(52_211_153/0.25)]">
              <div className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_3px,rgb(52_211_153/0.07)_3px,rgb(52_211_153/0.07)_4px)]" />
              <div className="absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-white/[0.08] to-transparent" />
              <motion.div style={{ x: eyeX, y: eyeY }} className="absolute inset-0 flex items-center justify-center gap-7 pb-3">
                <Eye happy={happy} reduce={reduce} />
                <Eye happy={happy} reduce={reduce} />
              </motion.div>
              <div className="absolute bottom-[9px] left-1/2 flex h-3 -translate-x-1/2 items-end gap-[3px]">
                {MOUTH.map((heights, i) => (
                  <motion.span
                    key={i}
                    className="w-[3px] rounded-full bg-emerald-300/90"
                    initial={false}
                    animate={{ height: talking ? heights : 3 }}
                    transition={
                      talking
                        ? { duration: 0.55, repeat: Infinity, repeatType: 'mirror', delay: i * 0.05 }
                        : { duration: 0.2 }
                    }
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Neck and body */}
          <span className="absolute top-[128px] left-1/2 h-2 w-8 -translate-x-1/2 bg-zinc-800" />
          <div className="absolute top-[134px] left-[38px] h-[46px] w-[84px] rounded-t-[18px] rounded-b-[30px] border border-emerald-300/30 bg-linear-to-b from-zinc-800 to-black">
            <motion.span
              className="absolute top-[14px] left-1/2 size-4 -translate-x-1/2 rounded-full bg-emerald-400 shadow-[0_0_16px_5px_rgb(52_211_153/0.6)]"
              animate={reduce ? undefined : { scale: [1, 1.25, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
          </div>

          {/* Hands */}
          <motion.span
            className="absolute top-[140px] left-[14px] size-[18px] rounded-full border border-emerald-300/40 bg-zinc-800"
            animate={reduce ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.span
            className="absolute top-[140px] right-[14px] size-[18px] rounded-full border border-emerald-300/40 bg-zinc-800"
            animate={
              waving && !reduce
                ? { y: [0, -36, -32, -36, -32, 0], x: [0, 6, 6, 6, 6, 0], rotate: [0, -20, 15, -20, 15, 0] }
                : { y: [0, -4, 0], x: 0, rotate: 0 }
            }
            transition={
              waving
                ? { duration: 1.8, repeat: Infinity, repeatDelay: 1 }
                : { duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }
            }
          />

          {/* Hover thruster */}
          <motion.span
            className="absolute top-[186px] left-1/2 h-3 w-16 -translate-x-1/2 rounded-full bg-emerald-400/70 blur-md"
            animate={reduce ? undefined : { opacity: [0.4, 0.9, 0.4], scaleX: [0.7, 1, 0.7] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          />
        </motion.div>
      </div>
    </div>
  )
}
