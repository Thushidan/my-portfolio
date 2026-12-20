import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Asterisk } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { useNav } from '../app/context'
import { ActionLink } from '../components/Action'
import Eyebrow from '../components/Eyebrow'
import RevealWords from '../components/Reveal'
import WorkArt from '../components/WorkArt'
import { owner, works, type Work as Project } from '../data/content'
import { pad } from '../data/sections'
import { useTilt } from '../hooks/useTilt'
import { fadeUp, pop, stagger } from '../lib/motion'
import { FRAME } from './frame'

const ROUND =
  'grid size-12 place-items-center rounded-full border border-bone/20 text-bone transition-colors duration-300 hover:border-ember hover:bg-ember hover:text-ink'

function Card({ work }: { work: Project }) {
  return (
    <div className="flex h-full flex-col rounded-[4px] bg-bone p-2.5 text-ink shadow-[0_50px_100px_-30px_rgb(0_0_0/0.95)]">
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[3px] bg-coal">
        <WorkArt kind={work.id} className="absolute inset-0 h-full w-full" />
      </div>
      <div className="flex items-center justify-between gap-3 px-1.5 pt-3 pb-1 text-[0.82rem]">
        <span className="flex min-w-0 items-center gap-2 font-semibold tracking-wide uppercase">
          <Asterisk className="size-4 shrink-0 text-blaze" aria-hidden />
          <span className="truncate">{work.title}</span>
        </span>
        <span className="shrink-0 text-ink/70">/{work.category}</span>
      </div>
    </div>
  )
}

// A fanned deck of project cards: drag the front card (or use the arrows) to deal the next.
function Deck({ index, onStep }: { index: number; onStep(direction: 1 | -1): void }) {
  const tilt = useTilt(5)
  const total = works.length

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') onStep(1)
    else if (event.key === 'ArrowLeft') onStep(-1)
    else return
    event.preventDefault()
  }

  return (
    <motion.div
      variants={pop}
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects (use the left and right arrow keys)"
      tabIndex={0}
      onKeyDown={onKeyDown}
      data-swipe-own
      data-cursor="Drag"
      className="relative aspect-[5/4] w-full rounded-md outline-offset-8 sm:aspect-[16/11] lg:aspect-auto lg:h-full"
    >
      {works.map((work, i) => {
        const depth = (i - index + total) % total // 0 = front, total - 1 = just dealt away
        const dealt = depth === total - 1
        return (
          <motion.div
            key={work.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${total}: ${work.title}`}
            aria-hidden={depth !== 0}
            className="absolute inset-y-[7%] right-[14%] left-0 lg:right-[16%] lg:left-[5%]"
            style={{ zIndex: total - depth, transformOrigin: '50% 100%' }}
            initial={false}
            animate={
              dealt
                ? { x: '-28%', y: '4%', rotate: -9, scale: 0.88, opacity: 0, filter: 'brightness(0.6)' }
                : {
                    x: `${depth * 9}%`,
                    y: `${depth * -2.5}%`,
                    rotate: depth * 2.5,
                    scale: 1 - depth * 0.08,
                    opacity: 1 - depth * 0.22,
                    filter: `brightness(${1 - depth * 0.28})`,
                  }
            }
            transition={{ type: 'spring', stiffness: 120, damping: 20, mass: 0.9 }}
          >
            <motion.div
              className="h-full cursor-grab active:cursor-grabbing"
              drag={depth === 0 ? 'x' : false}
              dragSnapToOrigin
              dragElastic={0.55}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80 || info.velocity.x < -500) onStep(1)
                else if (info.offset.x > 80 || info.velocity.x > 500) onStep(-1)
              }}
              onPointerMove={depth === 0 ? tilt.onPointerMove : undefined}
              onPointerLeave={tilt.onPointerLeave}
              style={depth === 0 ? tilt.style : undefined}
            >
              <Card work={work} />
            </motion.div>
          </motion.div>
        )
      })}
    </motion.div>
  )
}

export default function Work() {
  const { workIndex, setWorkIndex } = useNav()
  const work = works[workIndex]
  const step = (direction: 1 | -1) => setWorkIndex((workIndex + direction + works.length) % works.length)

  return (
    <section aria-labelledby="view-title" className={`${FRAME} flex flex-col gap-8 lg:gap-0`}>
      <div className="lg:col-start-1 lg:row-start-2 lg:self-end lg:pr-10 lg:pb-8">
        <Eyebrow index={4}>Selected work</Eyebrow>
        <RevealWords
          as="h2"
          id="view-title"
          tabIndex={-1}
          text="Things I've shaped"
          className="display text-[clamp(2.4rem,4vw,4.6rem)] leading-[0.92] outline-none"
        />
      </div>

      <div className="lg:col-span-2 lg:col-start-2 lg:row-span-3 lg:row-start-2 lg:py-6 lg:pl-6">
        <Deck index={workIndex} onStep={step} />
      </div>

      <div className="flex flex-col lg:col-start-1 lg:row-span-2 lg:row-start-3 lg:justify-between lg:pt-6 lg:pr-10 lg:pb-5">
        <motion.div variants={fadeUp} aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={work.id} initial="hidden" animate="show" exit="exit" variants={stagger(0, 0.05)}>
              <motion.p variants={fadeUp} className="label text-smoke">
                <span className="text-ember tabular-nums">{pad(workIndex + 1)}</span> / {pad(works.length)} ·{' '}
                {work.client} · {work.year}
              </motion.p>
              <RevealWords
                as="h3"
                text={work.title}
                className="display mt-3 text-[clamp(2rem,3.3vw,3.6rem)] leading-[0.92]"
              />
              <motion.p variants={fadeUp} className="label mt-3 text-glow">
                {work.category}
              </motion.p>
              <motion.p variants={fadeUp} className="mt-4 text-[0.94rem] leading-relaxed text-bone/80">
                {work.summary}
              </motion.p>
              <motion.ul variants={fadeUp} aria-label="Tools" className="mt-5 flex flex-wrap gap-2">
                {work.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-bone/15 px-3 py-1 text-[0.8rem] text-bone/85"
                  >
                    {tag}
                  </li>
                ))}
              </motion.ul>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => step(-1)} aria-label="Previous project" className={ROUND}>
            <ArrowLeft className="size-4" aria-hidden />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next project" className={ROUND}>
            <ArrowRight className="size-4" aria-hidden />
          </button>
          <ActionLink
            variant="ghost"
            href={owner.links.behance}
            target="_blank"
            rel="noreferrer"
            className="ml-1"
          >
            More on Behance
          </ActionLink>
        </motion.div>
      </div>
    </section>
  )
}
