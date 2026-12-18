import { motion } from 'framer-motion'
import { ArrowRight, ChevronDown, Mail } from 'lucide-react'
import { profile } from '../data/profile'
import Counter from './Counter'
import Cube3D from './Cube3D'
import Magnetic from './Magnetic'
import ScrambleText from './ScrambleText'

const BUILD_WORDS = [
  'scalable React interfaces.',
  'user-centered experiences.',
  'pixel-perfect design systems.',
  'end-to-end product features.',
]

const STATS = [
  { value: 6, suffix: '+', label: 'years building for the web' },
  { value: 4, suffix: '', label: 'product teams' },
  { value: 2, suffix: '', label: 'crafts: design and code' },
]

const ease = [0.16, 1, 0.3, 1]
const container = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } } }
const item = {
  hidden: { opacity: 0, y: 32, rotateX: -40 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.9, ease } },
}

function Letters({ text, className = '' }) {
  return (
    <span aria-hidden className={`inline-block ${className}`}>
      {[...text].map((char, i) => (
        <motion.span
          key={i}
          className="inline-block"
          whileHover={{ y: -12, rotateX: 25, scale: 1.08 }}
          transition={{ type: 'spring', stiffness: 400, damping: 12 }}
        >
          {char}
        </motion.span>
      ))}
    </span>
  )
}

function GridFloor() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] perspective-[500px] [mask-image:linear-gradient(to_top,black_15%,transparent)]"
    >
      <div className="absolute inset-x-[-60%] bottom-0 h-[220%] origin-bottom rotate-x-[72deg] grid-lines opacity-50 animate-grid-flow" />
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-emerald-400/60 to-transparent" />
    </div>
  )
}

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-svh items-center overflow-hidden pt-32 pb-24">
      <GridFloor />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1.15fr_1fr]">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="perspective-[900px]"
        >
          <motion.p
            variants={item}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/5 px-4 py-1.5 font-mono text-xs text-emerald-300"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            {profile.role} @ {profile.company}
          </motion.p>

          <motion.h1
            variants={item}
            className="mt-6 origin-bottom text-[clamp(2.4rem,10vw,4.5rem)] leading-[0.95] font-bold tracking-tight text-white"
          >
            <span className="sr-only">{profile.name}</span>
            <Letters text={profile.firstName} />
            <br />
            <Letters text={profile.lastName} className="text-glow text-emerald-400" />
          </motion.h1>

          <motion.p variants={item} className="mt-6 min-h-[3.5rem] font-mono text-base text-emerald-200 sm:min-h-0 sm:text-lg">
            <span className="text-emerald-500">&gt;</span> I build <ScrambleText words={BUILD_WORDS} />
            <span className="ml-0.5 animate-pulse text-emerald-400">_</span>
            <span className="sr-only">I build scalable React interfaces, user-centered experiences, pixel-perfect design systems and end-to-end product features.</span>
          </motion.p>

          <motion.p variants={item} className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-400">
            Software engineer and UI/UX engineer with 6+ years turning research and design into fast,
            accessible, production-ready React products.
          </motion.p>

          <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-4">
            <Magnetic>
              <a
                href="#experience"
                className="group inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 font-semibold text-black shadow-[0_0_30px_rgb(52_211_153/0.35)] transition-shadow hover:shadow-[0_0_45px_rgb(52_211_153/0.6)]"
              >
                Explore my work
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-semibold text-white transition-colors hover:border-emerald-400/60 hover:text-emerald-300"
              >
                <Mail className="size-4" />
                Get in touch
              </a>
            </Magnetic>
          </motion.div>

          <motion.dl variants={item} className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-8">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-mono text-3xl font-semibold text-white sm:text-4xl">
                  <Counter to={stat.value} suffix={stat.suffix} />
                </dd>
                <dd className="mt-1 text-xs leading-snug text-zinc-500 sm:text-sm">{stat.label}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.6, rotateY: -60 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 1.4, delay: 0.3, ease }}
        >
          <Cube3D />
        </motion.div>
      </div>

      <motion.a
        href="#about"
        aria-label="Scroll to the About section"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-zinc-500 transition-colors hover:text-emerald-300 sm:block"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ChevronDown className="size-6" />
      </motion.a>
    </section>
  )
}
