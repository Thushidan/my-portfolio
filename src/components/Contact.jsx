import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, Copy, GitBranch, Mail, Palette, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { profile } from '../data/profile'
import { useNovaEvent } from '../lib/novaEvents'
import Magnetic from './Magnetic'
import SectionHeading from './SectionHeading'

// Lucide has no brand logos, so each network gets a plain icon next to its name.
const SOCIAL_ICONS = { LinkedIn: UserRound, Behance: Palette, GitHub: GitBranch }

const ease = [0.16, 1, 0.3, 1]

export default function Contact() {
  const [copyState, setCopyState] = useState('idle')
  useNovaEvent('copy-email', () => copyEmail())

  useEffect(() => {
    if (copyState === 'idle') return
    const id = setTimeout(() => setCopyState('idle'), 2200)
    return () => clearTimeout(id)
  }, [copyState])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <section id="contact" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-28">
      <SectionHeading index="05" eyebrow="contact" title="Let's build something extraordinary.">
        Have a product to design, a UI to scale or a team that needs a design-minded engineer? My inbox is open.
      </SectionHeading>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 40, rotateX: -15 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease }}
          className="relative overflow-hidden rounded-3xl border border-emerald-400/25 bg-linear-to-br from-emerald-400/10 via-zinc-950/80 to-black p-8 sm:p-10"
        >
          <div aria-hidden className="absolute -top-24 -right-24 size-64 rounded-full bg-emerald-400/20 blur-3xl" />
          <p className="relative font-mono text-sm text-emerald-400">email me</p>
          <a
            href={`mailto:${profile.email}`}
            className="relative mt-3 block text-2xl font-semibold break-all text-white transition-colors hover:text-emerald-300 sm:text-3xl"
          >
            {profile.email}
          </a>

          <div className="relative mt-8 flex flex-wrap gap-3">
            <Magnetic>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 font-semibold text-black shadow-[0_0_30px_rgb(52_211_153/0.35)] transition-shadow hover:shadow-[0_0_45px_rgb(52_211_153/0.6)]"
              >
                <Mail className="size-4" />
                Send an email
              </a>
            </Magnetic>
            <Magnetic>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex min-w-40 items-center justify-center gap-2 rounded-full border border-white/15 px-6 py-3 font-semibold text-white transition-colors hover:border-emerald-400/60"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={copyState}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="inline-flex items-center gap-2"
                  >
                    {copyState === 'copied' ? (
                      <>
                        <Check className="size-4 text-emerald-300" /> Copied!
                      </>
                    ) : copyState === 'failed' ? (
                      <>Copy failed</>
                    ) : (
                      <>
                        <Copy className="size-4" /> Copy email
                      </>
                    )}
                  </motion.span>
                </AnimatePresence>
              </button>
            </Magnetic>
          </div>
          <p className="sr-only" aria-live="polite">
            {copyState === 'copied' ? 'Email address copied to clipboard' : ''}
          </p>
        </motion.div>

        <ul className="grid gap-3">
          {profile.socials.map((social, i) => {
            const Icon = SOCIAL_ICONS[social.label] ?? ArrowUpRight
            return (
              <motion.li
                key={social.label}
                initial={{ opacity: 0, x: 40, rotateY: -25 }}
                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, delay: i * 0.1, ease }}
              >
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-full items-center gap-4 rounded-2xl border border-white/10 bg-zinc-950/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/40 hover:shadow-[0_10px_40px_rgb(52_211_153/0.1)]"
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300">
                    <Icon className="size-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold text-white">{social.label}</span>
                    <span className="block font-mono text-sm text-zinc-500">{social.handle}</span>
                  </span>
                  <ArrowUpRight className="size-5 text-zinc-500 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-emerald-300" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </motion.li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
