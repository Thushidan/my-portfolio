import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { useRef, useState } from 'react'
import { experience } from '../data/profile'
import { useNovaEvent } from '../lib/novaEvents'
import SectionHeading from './SectionHeading'

const ease = [0.16, 1, 0.3, 1]

function Job({ job, index }) {
  const [open, setOpen] = useState(index === 0)
  useNovaEvent('experience-open-all', () => setOpen(true))
  const panelId = `job-panel-${index}`

  return (
    <motion.li
      initial={{ opacity: 0, x: 60, rotateY: -20 }}
      whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.8, ease }}
      className="relative pl-12 sm:pl-16"
    >
      <span
        aria-hidden
        className="absolute top-7 left-4 grid size-4 -translate-x-1/2 place-items-center sm:left-6"
      >
        {job.current && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
        )}
        <span className="relative size-3 rounded-full border-2 border-emerald-300 bg-black shadow-[0_0_14px_rgb(52_211_153/0.9)]" />
      </span>

      <article
        className={`rounded-2xl border bg-zinc-950/70 transition-colors duration-300 ${
          open ? 'border-emerald-400/35 shadow-[0_0_40px_rgb(52_211_153/0.07)]' : 'border-white/10 hover:border-white/20'
        }`}
      >
        <h3>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={panelId}
            className="flex w-full items-start justify-between gap-4 rounded-2xl p-6 text-left"
          >
            <span>
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-xl font-semibold text-white">{job.role}</span>
                {job.current && (
                  <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 font-mono text-xs text-emerald-300">
                    current
                  </span>
                )}
              </span>
              <span className="mt-1 block text-emerald-400">@ {job.company}</span>
              <span className="mt-1 block font-mono text-sm text-zinc-500">{job.period}</span>
            </span>
            <motion.span animate={{ rotate: open ? 180 : 0 }} className="mt-1 shrink-0 text-zinc-500">
              <ChevronDown className="size-5" />
            </motion.span>
          </button>
        </h3>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={panelId}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease }}
              className="overflow-hidden"
            >
              <div className="px-6 pb-6">
                <p className="border-l-2 border-emerald-400/40 pl-4 text-sm text-zinc-500 italic">{job.about}</p>
                <ul className="mt-5 space-y-3">
                  {job.points.map((point, i) => (
                    <motion.li
                      key={point}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + i * 0.07 }}
                      className="flex gap-3 text-zinc-300"
                    >
                      <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-emerald-400" />
                      {point}
                    </motion.li>
                  ))}
                </ul>
                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Skills used">
                  {job.tags.map((tag) => (
                    <li key={tag} className="rounded-md bg-emerald-400/10 px-2.5 py-1 font-mono text-xs text-emerald-300">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </article>
    </motion.li>
  )
}

export default function Experience() {
  const listRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 60%'] })
  const beam = useSpring(scrollYProgress, { stiffness: 120, damping: 25 })

  return (
    <section id="experience" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-28">
      <SectionHeading index="03" eyebrow="experience" title="Where I've built">
        Four teams across e-commerce, nonprofit digital and product engineering. Open a role to see what I did there.
      </SectionHeading>

      <div ref={listRef} className="relative">
        <div aria-hidden className="absolute top-0 bottom-0 left-4 w-px bg-white/10 sm:left-6" />
        <motion.div
          aria-hidden
          style={{ scaleY: beam }}
          className="absolute top-0 bottom-0 left-4 w-px origin-top bg-linear-to-b from-emerald-200 via-emerald-400 to-emerald-700 shadow-[0_0_12px_rgb(52_211_153/0.8)] sm:left-6"
        />
        <ol className="space-y-6 perspective-[1200px]">
          {experience.map((job, i) => (
            <Job key={job.company} job={job} index={i} />
          ))}
        </ol>
      </div>
    </section>
  )
}
