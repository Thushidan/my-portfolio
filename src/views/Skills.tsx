import { motion } from 'framer-motion'
import Eyebrow from '../components/Eyebrow'
import RevealWords from '../components/Reveal'
import { skillCount, skills } from '../data/content'
import { pad } from '../data/sections'
import { fadeUp, stagger } from '../lib/motion'
import { FRAME } from './frame'

const learning = skills.flatMap((group) => group.learning ?? [])

export default function Skills() {
  return (
    <section aria-labelledby="view-title" className={`${FRAME} flex flex-col gap-8 lg:gap-0`}>
      <div className="lg:col-start-1 lg:row-start-2 lg:self-end lg:pr-10 lg:pb-8">
        <Eyebrow index={5}>Skills</Eyebrow>
        <RevealWords
          as="h2"
          id="view-title"
          tabIndex={-1}
          text="Skills & craft"
          className="display text-[clamp(2.4rem,4.4vw,5rem)] leading-[0.92] outline-none"
        />
      </div>

      <div className="flex flex-col gap-6 lg:col-start-1 lg:row-span-2 lg:row-start-3 lg:justify-between lg:pt-6 lg:pr-10 lg:pb-5">
        <RevealWords
          text="Design and code under one roof: research and UI design in Figma, built in React and Tailwind, then checked for speed and accessibility."
          step={0.02}
          className="max-w-[30rem] text-[clamp(0.95rem,1.05vw,1.05rem)] leading-relaxed text-bone/80"
        />
        <motion.div variants={fadeUp} className="grid grid-cols-2 gap-4">
          <p className="border-t border-bone/15 pt-3">
            <span className="display block text-[clamp(2.4rem,4vw,4.2rem)] text-ember">
              {pad(skillCount)}
            </span>
            <span className="label mt-2 block text-smoke">Skills</span>
          </p>
          <p className="border-t border-bone/15 pt-3">
            <span className="display block text-[clamp(2.4rem,4vw,4.2rem)] text-ember">
              {pad(skills.length)}
            </span>
            <span className="label mt-2 block text-smoke">Disciplines</span>
          </p>
        </motion.div>
        <motion.p variants={fadeUp} className="text-[0.9rem] text-smoke">
          <span className="mr-1.5 text-ember" aria-hidden>
            ✦
          </span>
          Learning now: <span className="text-bone">{learning.join(', ')}</span>
        </motion.p>
      </div>

      <motion.ol
        variants={stagger(0.05, 0.06)}
        className="border-t border-bone/10 lg:col-span-2 lg:col-start-2 lg:row-span-3 lg:row-start-2 lg:flex lg:flex-col lg:justify-center lg:self-center lg:border-t-0 lg:py-6 lg:pl-10"
      >
        {skills.map((group, i) => (
          <motion.li
            key={group.name}
            variants={fadeUp}
            className="group relative grid grid-cols-[2.25rem_1fr] items-baseline gap-x-3 gap-y-3 border-b border-bone/10 py-4 lg:grid-cols-[2.75rem_minmax(9rem,13rem)_1fr] lg:items-center lg:py-[clamp(0.6rem,1.6vh,1.1rem)] lg:first:border-t"
          >
            {/* A warm sweep follows the pointer onto the row. */}
            <span
              aria-hidden
              className="absolute inset-0 origin-left scale-x-0 bg-[linear-gradient(90deg,rgb(255_90_31/0.16),transparent_80%)] transition-transform duration-700 ease-expo group-hover:scale-x-100"
            />
            <span className="label relative text-smoke tabular-nums transition-colors group-hover:text-ember">
              {pad(i + 1)}
            </span>
            <h3 className="relative text-[clamp(1.05rem,1.4vw,1.35rem)] font-semibold transition-transform duration-500 ease-expo group-hover:translate-x-2">
              {group.name}
            </h3>
            <ul className="relative col-start-2 flex flex-wrap gap-2 lg:col-start-3">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-bone/15 bg-ink/40 px-3 py-1 text-[0.8rem] text-bone/90 transition-colors duration-300 group-hover:border-bone/30"
                >
                  {item}
                </li>
              ))}
              {group.learning?.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-dashed border-ember/60 px-3 py-1 text-[0.8rem] text-glow"
                >
                  <span aria-hidden>✦ </span>
                  {item}
                  <span className="sr-only"> (learning)</span>
                </li>
              ))}
            </ul>
          </motion.li>
        ))}
      </motion.ol>
    </section>
  )
}
