import { motion } from 'framer-motion'
import { Briefcase, Code2, GraduationCap, Layers, PenTool, Workflow } from 'lucide-react'
import { profile } from '../data/profile'
import SectionHeading from './SectionHeading'
import TiltCard from './TiltCard'

const PILLARS = [
  {
    icon: Code2,
    title: 'Engineer',
    text: 'React and Tailwind CSS interfaces, wired to backend APIs to ship complete, end-to-end features.',
  },
  {
    icon: PenTool,
    title: 'Designer',
    text: 'UX research, UX audits and metrics, and UI design in Figma that drive user-centered decisions.',
  },
  {
    icon: Layers,
    title: 'System builder',
    text: 'Scalable component libraries and design systems that keep products consistent and pixel-perfect.',
  },
]

const FACTS = [
  { icon: Briefcase, label: 'Currently', value: `${profile.role} @ ${profile.company}` },
  { icon: GraduationCap, label: 'Education', value: `${profile.education.degree}, ${profile.education.school}` },
  { icon: Workflow, label: 'Ways of working', value: 'Agile Scrum and Waterfall' },
]

const ease = [0.16, 1, 0.3, 1]

export default function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-28">
      <SectionHeading index="01" eyebrow="about" title="Design-minded. Engineering-driven." />

      <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease }}
          className="space-y-5 text-lg leading-relaxed text-zinc-400"
        >
          <p className="text-2xl leading-snug text-zinc-200">{profile.summary}</p>
          <p>{profile.summaryMore}</p>
        </motion.div>

        <ul className="space-y-3">
          {FACTS.map(({ icon: Icon, label, value }, i) => (
            <motion.li
              key={label}
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.1, ease }}
              className="flex gap-4 rounded-2xl border border-white/10 bg-zinc-950/60 p-4"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="font-mono text-xs tracking-wider text-zinc-500 uppercase">{label}</p>
                <p className="mt-0.5 text-zinc-200">{value}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="mt-16 grid gap-5 md:grid-cols-3">
        {PILLARS.map(({ icon: Icon, title, text }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 50, rotateX: -30 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.8, delay: i * 0.12, ease }}
            className="perspective-[1000px]"
          >
            <TiltCard className="p-7">
              <Icon className="size-8 text-emerald-400" strokeWidth={1.5} />
              <h3 className="mt-5 text-xl font-semibold text-white">{title}</h3>
              <p className="mt-2 leading-relaxed text-zinc-400">{text}</p>
              <span className="absolute top-0 right-0 font-mono text-xs text-zinc-700">0{i + 1}</span>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
