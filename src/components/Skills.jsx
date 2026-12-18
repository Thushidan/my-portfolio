import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { skillFilters, skillGroups } from '../data/profile'
import { useNovaEvent } from '../lib/novaEvents'
import SectionHeading from './SectionHeading'
import TiltCard from './TiltCard'

const ALL_SKILLS = skillGroups.flatMap((group) => [...group.items, ...(group.learning ?? [])])

function Marquee() {
  const row = [...ALL_SKILLS, ...ALL_SKILLS]
  return (
    <div
      aria-hidden
      className="group relative mb-12 overflow-hidden border-y border-white/10 py-4 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
    >
      <div className="flex w-max animate-marquee gap-8 group-hover:[animation-play-state:paused]">
        {row.map((skill, i) => (
          <span key={i} className="flex items-center gap-8 font-mono text-sm whitespace-nowrap text-zinc-500">
            {skill}
            <span className="text-emerald-500">◆</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Skills() {
  const [filter, setFilter] = useState('all')
  useNovaEvent('skills-filter', (id) => setFilter(id))
  const visible = skillGroups.filter((group) => filter === 'all' || group.category === filter)

  return (
    <section id="skills" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-28">
      <SectionHeading index="02" eyebrow="skills" title="The toolkit">
        A mix of engineering, design research and tooling. Filter by discipline, and hover a card to tilt it.
      </SectionHeading>

      <Marquee />

      <div role="group" aria-label="Filter skills" className="mb-10 flex flex-wrap gap-2">
        {skillFilters.map((f) => {
          const isActive = filter === f.id
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={isActive}
              className={`relative isolate rounded-full border px-4 py-2 font-mono text-sm transition-colors ${
                isActive
                  ? 'border-emerald-400/50 text-black'
                  : 'border-white/10 text-zinc-400 hover:border-emerald-400/40 hover:text-emerald-300'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="skill-filter"
                  className="absolute inset-0 -z-10 rounded-full bg-emerald-400"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              {f.label}
            </button>
          )
        })}
      </div>

      <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map(({ id, title, icon: Icon, items, learning }) => (
            <motion.div
              key={id}
              layout
              initial={{ opacity: 0, scale: 0.85, rotateY: -35 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              exit={{ opacity: 0, scale: 0.85, rotateY: 35 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="perspective-[1000px]"
            >
              <TiltCard className="p-6" depth={30}>
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300 shadow-[0_0_20px_rgb(52_211_153/0.15)]">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="text-lg font-semibold text-white">{title}</h3>
                </div>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-zinc-300 transition-colors group-hover:border-emerald-400/25"
                    >
                      {skill}
                    </li>
                  ))}
                  {learning?.map((skill) => (
                    <li
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-emerald-400/40 px-3 py-1.5 text-sm text-emerald-300"
                    >
                      <Sparkles className="size-3.5" aria-hidden />
                      {skill}
                      <span className="sr-only">(currently learning)</span>
                    </li>
                  ))}
                </ul>
                {learning && (
                  <p className="mt-4 font-mono text-xs text-zinc-500">
                    <Sparkles className="mr-1 inline size-3 text-emerald-400" aria-hidden />
                    currently learning
                  </p>
                )}
              </TiltCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}
