import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownToLine, ArrowUpRight, Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ActionLink } from '../components/Action'
import Eyebrow from '../components/Eyebrow'
import RevealWords from '../components/Reveal'
import { owner } from '../data/content'
import { useClock } from '../hooks/useClock'
import { asset } from '../lib/assets'
import { EASE, fadeUp } from '../lib/motion'
import { FRAME } from './frame'

const SOCIALS = [
  { name: 'LinkedIn', href: owner.links.linkedin },
  { name: 'Behance', href: owner.links.behance },
]

function Email() {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2200)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(owner.email)
      setCopied(true)
    } catch {
      // No clipboard access (an old browser or an insecure page): the link still works.
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href={`mailto:${owner.email}`}
        className="group relative text-[clamp(1.05rem,1.55vw,1.55rem)] font-semibold break-all text-bone"
      >
        {owner.email}
        <span className="absolute inset-x-0 -bottom-1 h-px bg-bone/25" />
        <span className="absolute inset-x-0 -bottom-1 h-px origin-left scale-x-0 bg-ember transition-transform duration-500 ease-expo group-hover:scale-x-100" />
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy email address"
        className="relative grid size-11 place-items-center overflow-hidden rounded-full border border-bone/20 text-bone transition-colors hover:border-ember hover:text-ember"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={copied ? 'done' : 'copy'}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {copied ? (
              <Check className="size-4 text-ember" aria-hidden />
            ) : (
              <Copy className="size-4" aria-hidden />
            )}
          </motion.span>
        </AnimatePresence>
      </button>
      <span role="status" className="sr-only">
        {copied ? 'Email address copied' : ''}
      </span>
    </div>
  )
}

export default function Contact() {
  const time = useClock(owner.timeZone)
  return (
    <section aria-labelledby="view-title" className={`${FRAME} flex flex-col gap-10 lg:gap-0`}>
      <div className="lg:col-span-3 lg:row-span-2 lg:row-start-2 lg:self-end lg:pb-8">
        <Eyebrow index={6}>Contact</Eyebrow>
        <RevealWords
          as="h2"
          id="view-title"
          tabIndex={-1}
          text="Let's build something together."
          step={0.07}
          className="display max-w-[13ch] text-[clamp(3rem,7.4vw,9rem)] leading-[0.88] outline-none"
        />
      </div>

      <motion.div variants={fadeUp} className="lg:col-start-1 lg:row-start-4 lg:self-end lg:pr-10 lg:pb-5">
        <p className="label mb-3 text-smoke">Write to me</p>
        <Email />
      </motion.div>

      <motion.div variants={fadeUp} className="lg:col-start-2 lg:row-start-4 lg:self-end lg:px-10 lg:pb-5">
        <p className="label mb-1 text-smoke">Elsewhere</p>
        <ul>
          {SOCIALS.map((social) => (
            <li key={social.name} className="border-b border-bone/10">
              <a
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="group flex min-h-12 items-center justify-between text-[1.1rem] font-semibold text-bone transition-colors hover:text-ember"
              >
                <span className="transition-transform duration-500 ease-expo group-hover:translate-x-2">
                  {social.name}
                </span>
                <ArrowUpRight
                  className="size-5 transition-transform duration-500 ease-expo group-hover:rotate-45"
                  aria-hidden
                />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </motion.div>

      <motion.div
        variants={fadeUp}
        className="flex flex-col items-start gap-5 lg:col-start-3 lg:row-start-4 lg:items-end lg:self-end lg:pb-5 lg:pl-10"
      >
        <p className="text-[0.95rem] text-smoke lg:text-right">
          Based in <span className="text-bone">{owner.location}</span>
          <br />
          Local time <span className="text-bone tabular-nums">{time || '--:--'}</span> (GMT+5:30)
        </p>
        <ActionLink href={asset(owner.cv)} download icon={<ArrowDownToLine className="size-4" aria-hidden />}>
          Download CV
        </ActionLink>
      </motion.div>
    </section>
  )
}
