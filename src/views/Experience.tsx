import { AnimatePresence, motion } from 'framer-motion'
import { useState, type KeyboardEvent } from 'react'
import Eyebrow from '../components/Eyebrow'
import RevealWords from '../components/Reveal'
import { jobs } from '../data/content'
import { pad } from '../data/sections'
import { fadeUp, stagger } from '../lib/motion'
import { FRAME } from './frame'

export default function Experience() {
  const [active, setActive] = useState(0)
  const job = jobs[active]

  const select = (index: number) => {
    const next = (index + jobs.length) % jobs.length
    setActive(next)
    document.getElementById(`tab-${jobs[next].id}`)?.focus()
  }

  // Arrow keys move between the tabs (and stop the page from changing section).
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowDown: active + 1,
      ArrowRight: active + 1,
      ArrowUp: active - 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: jobs.length - 1,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    select(moves[event.key])
  }

  return (
    <section aria-labelledby="view-title" className={`${FRAME} flex flex-col gap-8 lg:gap-0`}>
      <div className="lg:col-span-2 lg:row-start-2 lg:self-end lg:pb-8">
        <Eyebrow index={3}>Experience</Eyebrow>
        <RevealWords
          as="h2"
          id="view-title"
          tabIndex={-1}
          text="Four teams, one craft."
          className="display text-[clamp(2.4rem,5vw,5.6rem)] leading-[0.92] outline-none"
        />
      </div>

      <motion.div
        role="tablist"
        aria-label="Roles"
        aria-orientation="vertical"
        onKeyDown={onKeyDown}
        variants={stagger(0, 0.07)}
        className="grid grid-cols-2 gap-x-4 lg:col-start-1 lg:row-span-2 lg:row-start-3 lg:flex lg:flex-col lg:pt-6 lg:pr-10"
      >
        {jobs.map((item, i) => {
          const selected = i === active
          return (
            <motion.button
              key={item.id}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={selected}
              aria-controls="job-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              variants={fadeUp}
              className="group relative flex min-h-11 items-center justify-between gap-3 border-b border-bone/10 py-3.5 pl-4 text-left lg:py-[clamp(0.8rem,2vh,1.25rem)] lg:pl-5"
            >
              {selected && (
                <motion.span
                  layoutId="job-marker"
                  className="absolute inset-y-0 left-0 w-[3px] bg-ember"
                  transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                />
              )}
              <span className="min-w-0">
                <span className="label block text-[0.68rem] text-smoke">{item.period}</span>
                <span
                  className={`mt-1.5 block text-[clamp(1rem,1.5vw,1.45rem)] leading-tight font-semibold transition-colors duration-300 ${
                    selected ? 'text-bone' : 'text-bone/55 group-hover:text-bone'
                  }`}
                >
                  {item.company}
                </span>
              </span>
              <span
                className={`label hidden tabular-nums transition-colors lg:block ${selected ? 'text-ember' : 'text-smoke'}`}
              >
                {pad(i + 1)}
              </span>
            </motion.button>
          )
        })}
      </motion.div>

      <motion.div
        variants={fadeUp}
        className="lg:col-span-2 lg:col-start-2 lg:row-span-2 lg:row-start-3 lg:pt-6 lg:pb-5 lg:pl-10"
      >
        <div
          role="tabpanel"
          id="job-panel"
          aria-labelledby={`tab-${job.id}`}
          tabIndex={0}
          className="rounded-sm"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={job.id} initial="hidden" animate="show" exit="exit" variants={stagger(0, 0.06)}>
              <motion.p variants={fadeUp} className="label text-ember">
                {job.period}
              </motion.p>
              <RevealWords
                as="h3"
                text={job.role}
                step={0.06}
                className="display mt-3 max-w-[20ch] text-[clamp(1.8rem,3vw,3.3rem)] leading-[0.94]"
              />
              <motion.p variants={fadeUp} className="mt-3 text-[1rem] font-semibold">
                {job.company}
              </motion.p>
              <motion.p
                variants={fadeUp}
                className="mt-2 max-w-[46rem] text-[0.92rem] leading-relaxed text-smoke"
              >
                {job.about}
              </motion.p>
              <ol className="mt-5 grid gap-3">
                {job.highlights.map((highlight, i) => (
                  <motion.li
                    key={highlight}
                    variants={fadeUp}
                    className="grid max-w-[46rem] grid-cols-[2.25rem_1fr] border-t border-bone/10 pt-3 text-[0.94rem] leading-relaxed text-bone/85"
                  >
                    <span className="label pt-1 text-ember tabular-nums">{pad(i + 1)}</span>
                    {highlight}
                  </motion.li>
                ))}
              </ol>
              <motion.ul variants={fadeUp} aria-label="Stack" className="mt-5 flex flex-wrap gap-2">
                {job.stack.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-bone/15 px-3 py-1 text-[0.8rem] text-bone/85"
                  >
                    {item}
                  </li>
                ))}
              </motion.ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  )
}
