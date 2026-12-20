import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Asterisk } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNav } from '../app/context'
import { ActionButton } from '../components/Action'
import RevealWords from '../components/Reveal'
import WorkArt from '../components/WorkArt'
import { owner, works } from '../data/content'
import { useTilt } from '../hooks/useTilt'
import { face } from '../lib/assets'
import { CURTAIN, EASE, fadeUp, pop, stagger } from '../lib/motion'
import { FRAME } from './frame'

const LETTERS = owner.first.toUpperCase().split('')
const ROTATE_EVERY = 4500 // ms per featured project

// The big name, bottom left. Letters rise one by one and catch fire on hover.
function Name() {
  return (
    <motion.p
      aria-hidden
      className="display flex text-[min(14.2vw,5.6rem)] text-bone sm:text-[min(14vw,8rem)] lg:text-[min(9.4vw,17vh)]"
      variants={stagger(0, 0.045)}
    >
      {LETTERS.map((letter, i) => (
        <span
          key={i}
          className="-mt-[0.12em] -mb-[0.06em] inline-block overflow-hidden pt-[0.12em] pb-[0.06em]"
        >
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: '110%' },
              show: { y: '0%', transition: { duration: 1.1, ease: EASE } },
              exit: { y: '-110%', transition: { duration: 0.5, ease: CURTAIN } },
            }}
            whileHover={{ y: '-8%', color: '#ff5a1f', transition: { duration: 0.3 } }}
          >
            {letter}
          </motion.span>
        </span>
      ))}
    </motion.p>
  )
}

// The white card on the right: cycles through the projects, opens the one shown.
function Featured() {
  const { go } = useNav()
  const tilt = useTilt(7)
  const [tick, setTick] = useState(0)
  const [paused, setPaused] = useState(false)
  const index = tick % works.length
  const work = works[index]

  useEffect(() => {
    if (paused) return
    const timer = setTimeout(() => setTick((t) => t + 1), ROTATE_EVERY)
    return () => clearTimeout(timer)
  }, [tick, paused])

  return (
    <motion.div variants={pop} className="w-[clamp(14rem,32vh,18.5rem)]">
      <motion.button
        type="button"
        data-cursor="View"
        onClick={() => go('work', { work: index })}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => {
          setPaused(false)
          tilt.onPointerLeave()
        }}
        onPointerMove={tilt.onPointerMove}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        style={tilt.style}
        className="group block w-full rounded-[3px] bg-bone p-2 text-left text-ink shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)]"
      >
        <span className="sr-only">
          Featured work: {work.title}, {work.category}. Open it in Work.
        </span>
        <span aria-hidden className="relative block aspect-[16/11] overflow-hidden rounded-[2px] bg-coal">
          {/* Each new project wipes in over the last (later ones stack on top). */}
          <span className="absolute inset-0 isolate block">
            <AnimatePresence initial={false}>
              <motion.span
                key={tick}
                className="absolute inset-0 block"
                style={{ zIndex: tick }}
                initial={{ clipPath: 'inset(0% 0% 0% 100%)' }}
                animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                exit={{ opacity: 1, transition: { duration: 0.9 } }}
                transition={{ duration: 0.9, ease: CURTAIN }}
              >
                <motion.span
                  className="block h-full w-full"
                  initial={{ scale: 1.25 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.4, ease: EASE }}
                >
                  <WorkArt
                    kind={work.id}
                    className="h-full w-full transition-transform duration-700 ease-expo group-hover:scale-105"
                  />
                </motion.span>
              </motion.span>
            </AnimatePresence>
          </span>
          {/* Time until the next project. */}
          {!paused && (
            <motion.span
              key={`bar-${tick}`}
              className="absolute inset-x-0 bottom-0 z-10 block h-[3px] origin-left bg-ember"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: ROTATE_EVERY / 1000, ease: 'linear' }}
            />
          )}
        </span>
        <span aria-hidden className="flex items-center justify-between gap-3 px-1 pt-2.5 pb-1 text-[0.8rem]">
          <span className="flex min-w-0 items-center gap-1.5">
            <Asterisk className="size-4 shrink-0 text-ember transition-transform duration-700 group-hover:rotate-180" />
            <span className="relative block h-[1.2em] min-w-0 flex-1 overflow-hidden">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={work.id}
                  className="block truncate font-semibold tracking-wide uppercase"
                  initial={{ y: '100%' }}
                  animate={{ y: '0%' }}
                  exit={{ y: '-100%' }}
                  transition={{ duration: 0.6, ease: EASE }}
                >
                  {work.title}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
          <span className="shrink-0 text-ink/70">/{work.category}</span>
        </span>
      </motion.button>
    </motion.div>
  )
}

// The dark "Let's talk" card, bottom right.
function Talk() {
  const { go } = useNav()
  const tilt = useTilt(6)
  return (
    <motion.div variants={pop} className="w-full sm:max-w-[23rem]">
      <motion.button
        type="button"
        onClick={() => go('contact')}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
        style={tilt.style}
        className="group relative flex w-full gap-4 rounded-[3px] border border-bone/12 bg-ink/85 p-2.5 text-left backdrop-blur-md transition-colors duration-500 hover:border-ember/60"
      >
        <picture className="block size-[5.25rem] shrink-0 overflow-hidden rounded-[2px] bg-char">
          <source type="image/avif" srcSet={face.avif} />
          <source type="image/webp" srcSet={face.webp} />
          <img
            src={face.jpg}
            alt=""
            width={240}
            height={240}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-expo group-hover:scale-110"
          />
        </picture>
        <span className="flex min-w-0 flex-col justify-between py-0.5 pr-12">
          <span className="text-[0.8rem] text-smoke">Let&rsquo;s talk</span>
          <span>
            <span className="block text-[1.05rem] font-semibold text-bone">{owner.first}</span>
            <span className="block text-[0.8rem] text-smoke">{owner.role}</span>
            <span className="sr-only"> (go to Contact)</span>
          </span>
        </span>
        <Asterisk
          aria-hidden
          className="absolute top-2.5 right-2.5 size-4 text-ember transition-transform duration-700 group-hover:rotate-180"
        />
        <span
          aria-hidden
          className="absolute right-2.5 bottom-2.5 grid size-10 place-items-center rounded-[2px] bg-bone text-ink transition-colors duration-300 group-hover:bg-ember"
        >
          <ArrowUpRight className="size-4 transition-transform duration-500 ease-expo group-hover:rotate-45" />
        </span>
      </motion.button>
    </motion.div>
  )
}

export default function Home() {
  const { go } = useNav()
  return (
    <section aria-labelledby="view-title" className={`${FRAME} flex flex-col`}>
      <div className="lg:col-start-1 lg:row-start-3 lg:pt-6 lg:pr-10">
        <RevealWords
          as="h2"
          id="view-title"
          tabIndex={-1}
          text={owner.tagline}
          step={0.035}
          className="max-w-[23rem] indent-10 text-[clamp(1rem,1.3vw,1.2rem)] leading-[1.4] font-medium uppercase outline-none"
        />
        <motion.div variants={fadeUp} className="mt-7 flex flex-wrap gap-3">
          <ActionButton onClick={() => go('work')}>See my work</ActionButton>
          <ActionButton variant="ghost" onClick={() => go('about')}>
            About me
          </ActionButton>
        </motion.div>
      </div>

      <div className="hidden lg:col-start-3 lg:row-start-3 lg:block lg:self-start lg:justify-self-end">
        <Featured />
      </div>

      <div className="mt-auto pt-10 lg:col-span-2 lg:col-start-1 lg:row-start-4 lg:mt-0 lg:self-end lg:pt-0 lg:pb-5">
        <motion.p variants={fadeUp} className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="text-[clamp(1.1rem,1.6vw,1.6rem)] font-semibold">©2026</span>
          <span className="label text-smoke">{owner.roles}</span>
        </motion.p>
        <Name />
      </div>

      <div className="mt-6 lg:col-start-3 lg:row-start-4 lg:mt-0 lg:self-end lg:justify-self-end lg:pb-5">
        <Talk />
      </div>
    </section>
  )
}
