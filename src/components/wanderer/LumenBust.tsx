import { motion } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'

export type CreatureState = 'idle' | 'active' | 'celebrate'

type Props = { state: CreatureState; size?: number; label: string }

const FROST = '#9ED8FF'
const TOXIC = '#A3FF4F'

// Lumen, head and shoulders, for the mini-dock. Same hooded design as the 3D
// Wanderer at the camp. Shares the creature interface (state, size, label), so
// a Rive file can replace it later without touching the dock.
export default function LumenBust({ state, size = 56, label }: Props) {
  const reduce = useReducedMotion()
  const cheering = state === 'celebrate'
  const eyes = cheering ? TOXIC : FROST

  return (
    <motion.svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role="img"
      aria-label={label}
      animate={
        reduce
          ? undefined
          : cheering
            ? { y: [0, -9, 0, -5, 0], rotate: [0, -6, 6, -3, 0] }
            : { y: [0, -1.5, 0] }
      }
      transition={
        cheering ? { duration: 1.1, ease: 'easeOut' } : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
      }
    >
      <defs>
        <radialGradient id="lumen-bust-lantern">
          <stop offset="0%" stopColor="#8dffc4" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#2BE47F" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="52" cy="45" r="11" fill="url(#lumen-bust-lantern)" opacity={cheering ? 1 : 0.7} />
      <path d="M7 66c2-16 12-23 25-23s23 7 25 23z" fill="#0d1f17" stroke="#1f5c3f" strokeWidth="1.5" />
      <path d="M32 9c5-5 11-6 15-4-5 2-8 5-9 8z" fill="#0f241b" stroke="#1f5c3f" strokeWidth="1.2" />
      <path
        d="M32 9c-12 0-18 10-17 22 1 10 8 16 17 16s16-6 17-16c1-12-5-22-17-22z"
        fill="#0f241b"
        stroke="#1f5c3f"
        strokeWidth="1.5"
      />
      <ellipse cx="32" cy="31" rx="10.5" ry="12" fill="#020504" />
      <motion.g
        style={{ transformOrigin: '32px 31px' }}
        animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1] }}
        transition={{ duration: 0.35, times: [0, 0.4, 0.6, 1], repeat: Infinity, repeatDelay: 3.6 }}
      >
        <ellipse cx="28" cy="31" rx="2.5" ry={state === 'active' ? 2 : 1.7} fill={eyes} />
        <ellipse cx="36" cy="31" rx="2.5" ry={state === 'active' ? 2 : 1.7} fill={eyes} />
      </motion.g>
      <circle cx="32" cy="47" r="2" fill="#2BE47F" />
      <rect x="49" y="40" width="6" height="8" rx="1" fill="#0e1a15" stroke="#2BE47F" strokeWidth="1" />
      <circle cx="52" cy="44" r="1.6" fill="#d9ffe9" />
      {cheering && !reduce && (
        <g fill={TOXIC}>
          {[
            [10, 14],
            [54, 12],
            [6, 34],
            [58, 30],
          ].map(([x, y], i) => (
            <motion.circle
              key={i}
              cx={x}
              cy={y}
              r="1.6"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0, 1.6, 0] }}
              transition={{ duration: 0.9, delay: i * 0.12, repeat: 1 }}
            />
          ))}
        </g>
      )}
    </motion.svg>
  )
}
