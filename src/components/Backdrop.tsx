import { AnimatePresence, motion, useReducedMotion, useTransform } from 'framer-motion'
import { usePointer, useNav } from '../app/context'
import { sections } from '../data/sections'
import { useMedia } from '../hooks/useMedia'
import { portrait } from '../lib/assets'
import { CURTAIN, EASE } from '../lib/motion'
import { seeded } from '../lib/random'

// Sparks of ember drifting up through the smoke.
const EMBERS = (() => {
  const random = seeded(7)
  return Array.from({ length: 22 }, () => ({
    left: random() * 100,
    size: 1.5 + random() * 2.5,
    drift: (random() - 0.5) * 90,
    duration: 7 + random() * 8,
    delay: random() * 10,
    glow: random() > 0.6,
  }))
})()

function Embers() {
  return (
    <div className="absolute inset-0">
      {EMBERS.map((ember, i) => (
        <motion.span
          key={i}
          className={`absolute bottom-0 rounded-full ${ember.glow ? 'bg-glow' : 'bg-ember'}`}
          style={{
            left: `${ember.left}%`,
            width: ember.size,
            height: ember.size,
            boxShadow: '0 0 8px 2px rgb(255 90 31 / 0.55)',
          }}
          initial={{ y: 0, x: 0, opacity: 0 }}
          animate={{ y: '-105vh', x: ember.drift, opacity: [0, 1, 0.8, 0] }}
          transition={{
            duration: ember.duration,
            delay: ember.delay,
            repeat: Infinity,
            ease: 'linear',
            opacity: {
              duration: ember.duration,
              delay: ember.delay,
              repeat: Infinity,
              times: [0, 0.1, 0.7, 1],
            },
          }}
        />
      ))}
    </div>
  )
}

// Slow-moving clouds of red smoke, layered over the photograph's own.
function Smoke() {
  const clouds = [
    {
      className: 'left-[-20%] bottom-[-30%] h-[80%] w-[70%]',
      colour: '226 58 28',
      move: { x: [0, 60, 0], y: [0, -30, 0] },
      t: 18,
    },
    {
      className: 'right-[-25%] top-[10%] h-[90%] w-[65%]',
      colour: '143 22 13',
      move: { x: [0, -70, 0], y: [0, 40, 0] },
      t: 22,
    },
    {
      className: 'left-[25%] bottom-[-45%] h-[70%] w-[60%]',
      colour: '255 90 31',
      move: { x: [0, -40, 0], scale: [1, 1.15, 1] },
      t: 16,
    },
  ]
  return (
    <>
      {clouds.map((cloud, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full mix-blend-screen ${cloud.className}`}
          style={{
            background: `radial-gradient(closest-side, rgb(${cloud.colour} / 0.32), rgb(${cloud.colour} / 0.1) 55%, transparent)`,
          }}
          animate={cloud.move}
          transition={{ duration: cloud.t, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </>
  )
}

// The giant faint word behind each section; letters rise in one by one.
function GhostWord({ word, ready }: { word: string; ready: boolean }) {
  const pointer = usePointer()
  const x = useTransform(pointer.x, (v) => v * 22)
  const letters = word.toUpperCase().split('')
  return (
    <motion.div
      className="absolute inset-x-0 top-[13%] flex justify-center px-6 md:top-[14%] md:px-10"
      style={{ x }}
    >
      <AnimatePresence mode="wait">
        <motion.p
          key={word}
          className="display flex whitespace-nowrap text-bone/[0.07]"
          // Fit the word to the frame: fewer letters, bigger type (capped).
          style={{ fontSize: `min(19vw, calc(92vw / ${letters.length * 0.66}))` }}
          initial="hidden"
          animate={ready ? 'show' : 'hidden'}
          exit="hidden"
          variants={{ show: { transition: { staggerChildren: 0.045, delayChildren: 0.15 } } }}
        >
          {letters.map((letter, i) => (
            <span key={i} className="inline-block overflow-hidden">
              <motion.span
                className="inline-block"
                variants={{
                  hidden: { y: '100%' },
                  show: { y: '0%', transition: { duration: 1.1, ease: EASE } },
                }}
              >
                {letter}
              </motion.span>
            </span>
          ))}
        </motion.p>
      </AnimatePresence>
    </motion.div>
  )
}

// Everything behind the content: the portrait (moved and zoomed for each
// section), shading for legibility, smoke, embers, the ghost word and film grain.
export default function Backdrop() {
  const { section, ready } = useNav()
  const pointer = usePointer()
  const reduce = useReducedMotion()
  const narrow = useMedia('(max-width: 767px)')
  const photo = sections[section].photo
  const px = useTransform(pointer.x, (v) => v * -16)
  const py = useTransform(pointer.y, (v) => v * -10)
  // Phones crop the photo to a narrow slice; move it less so the face stays in view.
  const reach = narrow ? 0.4 : 1

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div className="absolute inset-0" style={{ x: px, y: py }}>
        <motion.div
          className="absolute -inset-[4%]"
          initial={{ scale: 1.3, opacity: 0 }}
          animate={
            ready
              ? { x: `${photo.x * reach}%`, y: `${photo.y}%`, scale: photo.scale, opacity: 1 }
              : { scale: 1.3, opacity: 0 }
          }
          transition={{ duration: 1.7, ease: CURTAIN }}
        >
          <picture>
            <source type="image/avif" srcSet={portrait.avif} sizes="108vw" />
            <source type="image/webp" srcSet={portrait.webp} sizes="108vw" />
            <img
              src={portrait.jpg}
              alt=""
              width={portrait.width}
              height={portrait.height}
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover object-[46%_40%]"
            />
          </picture>
        </motion.div>
      </motion.div>

      {/* Each section darkens the portrait as much as its content needs. */}
      <motion.div
        className="absolute inset-0 bg-ink"
        initial={{ opacity: 1 }}
        animate={{ opacity: ready ? photo.shade : 1 }}
        transition={{ duration: 1.4, ease: EASE }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(6_4_4/0.82)_0%,rgb(6_4_4/0.3)_40%,transparent_62%)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(0deg,rgb(6_4_4/0.92),transparent)]" />
      <div className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(180deg,rgb(6_4_4/0.75),transparent)]" />

      {!reduce && <Smoke />}
      {!reduce && <Embers />}
      <GhostWord word={sections[section].ghost} ready={ready} />
      <div className="grain absolute -inset-[20%] animate-grain opacity-[0.08] mix-blend-overlay" />
    </div>
  )
}
