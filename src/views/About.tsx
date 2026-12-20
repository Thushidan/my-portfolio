import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { ArrowDownToLine, GraduationCap } from 'lucide-react'
import { useEffect } from 'react'
import { useNav } from '../app/context'
import { ActionLink } from '../components/Action'
import Eyebrow from '../components/Eyebrow'
import RevealWords from '../components/Reveal'
import { jobs, owner, skillCount } from '../data/content'
import { pad } from '../data/sections'
import { asset } from '../lib/assets'
import { EASE, fadeUp, pop, stagger } from '../lib/motion'
import { FRAME } from './frame'

const STATS = [
  { value: 6, suffix: '+', label: 'Years of experience' },
  { value: jobs.length, suffix: '', label: 'Companies' },
  { value: skillCount, suffix: '', label: 'Skills' },
]

// A number that counts up once the view is on screen.
function Count({ value, suffix }: { value: number; suffix: string }) {
  const { ready } = useNav()
  const reduce = useReducedMotion()
  const count = useMotionValue(0)
  const text = useTransform(count, (v) => `${pad(Math.round(v))}${suffix}`)

  useEffect(() => {
    if (!ready) return
    if (reduce) {
      count.set(value)
      return
    }
    const controls = animate(count, value, { duration: 1.8, delay: 0.7, ease: EASE })
    return () => controls.stop()
  }, [ready, reduce, value, count])

  return (
    <>
      <motion.span aria-hidden>{text}</motion.span>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
    </>
  )
}

export default function About() {
  const current = jobs[0]
  return (
    <section aria-labelledby="view-title" className={`${FRAME} flex flex-col gap-10 lg:gap-0`}>
      <div className="lg:col-span-2 lg:row-start-2 lg:self-end lg:pr-10 lg:pb-8">
        <Eyebrow index={2}>About me</Eyebrow>
        <RevealWords
          as="h2"
          id="view-title"
          tabIndex={-1}
          text={owner.statement}
          className="display max-w-[22ch] text-[clamp(2.3rem,4vw,4.6rem)] leading-[0.92] outline-none"
        />
      </div>

      <div className="flex flex-col gap-10 lg:col-start-1 lg:row-span-2 lg:row-start-3 lg:justify-between lg:gap-6 lg:pt-6 lg:pr-10 lg:pb-5">
        <RevealWords
          text={owner.profile}
          step={0.008}
          className="max-w-[34rem] text-[clamp(0.92rem,1vw,1rem)] leading-relaxed text-bone/80"
        />
        <motion.dl variants={stagger(0, 0.1)} className="grid grid-cols-3 gap-4">
          {STATS.map((stat) => (
            <motion.div
              key={stat.label}
              variants={fadeUp}
              className="flex flex-col border-t border-bone/15 pt-3"
            >
              <dt className="label order-2 mt-2 text-smoke">{stat.label}</dt>
              <dd className="display order-1 text-[clamp(2.4rem,4vw,4.2rem)] text-ember tabular-nums">
                <Count value={stat.value} suffix={stat.suffix} />
              </dd>
            </motion.div>
          ))}
        </motion.dl>
      </div>

      <div className="flex flex-col gap-4 lg:col-start-3 lg:row-span-2 lg:row-start-3 lg:justify-end lg:pt-6 lg:pb-5 lg:pl-10">
        <motion.div
          variants={pop}
          className="rounded-[3px] border border-bone/12 bg-ink/75 p-5 backdrop-blur-md"
        >
          <p className="label flex items-center gap-2.5 text-smoke">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ember opacity-70 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-ember" />
            </span>
            Currently
          </p>
          <p className="mt-3 text-[1.15rem] leading-snug font-semibold">
            {current.role} at {current.company}
          </p>
          <p className="mt-1 text-[0.85rem] text-smoke">
            {current.period} · {owner.location}
          </p>
        </motion.div>

        <motion.div variants={pop} className="rounded-[3px] bg-bone p-5 text-ink">
          <GraduationCap className="size-5 text-blaze" aria-hidden />
          <p className="label mt-4 text-ink/65">Education</p>
          <p className="mt-1 text-[1.15rem] font-semibold">{owner.education.degree}</p>
          <p className="text-[0.85rem] text-ink/75">{owner.education.school}</p>
        </motion.div>

        <motion.div variants={fadeUp}>
          <ActionLink
            variant="ghost"
            href={asset(owner.cv)}
            download
            icon={<ArrowDownToLine className="size-4" aria-hidden />}
          >
            Download CV
          </ActionLink>
        </motion.div>
      </div>
    </section>
  )
}
