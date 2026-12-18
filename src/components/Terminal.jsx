import { motion, useScroll, useTransform } from 'framer-motion'
import { TerminalSquare } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { experience, profile, skillGroups } from '../data/profile'
import { BOT_NAME } from '../data/tour'
import { novaEmit, useNovaEvent } from '../lib/novaEvents'
import SectionHeading from './SectionHeading'

const SECTIONS = ['about', 'skills', 'experience', 'contact']
const SUGGESTIONS = ['help', 'about', 'skills', 'experience', 'contact', 'tour']

const link = (href, text) => (
  <a
    href={href}
    target={href.startsWith('http') ? '_blank' : undefined}
    rel="noreferrer"
    className="text-emerald-300 underline decoration-emerald-400/40 underline-offset-4 hover:decoration-emerald-300"
  >
    {text}
  </a>
)

const COMMANDS = {
  help: () => [
    { text: 'Available commands:', tone: 'accent' },
    { text: '  about        who I am' },
    { text: '  skills       my toolkit' },
    { text: '  experience   where I have worked' },
    { text: '  education    my degree' },
    { text: '  contact      how to reach me' },
    { text: '  goto <name>  jump to a section (about, skills, experience, contact)' },
    { text: `  tour         ask ${BOT_NAME} for a guided tour` },
    { text: '  whoami       who you are' },
    { text: '  clear        clear the screen' },
    { text: 'Tip: Tab autocompletes, ↑ and ↓ browse history.', tone: 'muted' },
  ],
  about: () => [{ text: profile.summary }, { text: profile.summaryMore }],
  skills: () =>
    skillGroups.map((group) => ({
      text: `${group.title.padEnd(28, ' ')}${[...group.items, ...(group.learning ?? []).map((s) => `${s}*`)].join(', ')}`,
    })).concat({ text: '* currently learning', tone: 'muted' }),
  experience: () =>
    experience.map((job) => ({ text: `${job.short.padEnd(14, ' ')}${job.role} @ ${job.company}` })),
  education: () => [{ text: `${profile.education.degree}, ${profile.education.school}` }],
  contact: () => [
    { text: <>email     {link(`mailto:${profile.email}`, profile.email)}</> },
    ...profile.socials.map((s) => ({ text: <>{s.label.toLowerCase().padEnd(10, ' ')}{link(s.href, s.handle)}</> })),
  ],
  whoami: () => [{ text: "visitor: a curious human exploring Thushidan's portfolio. Welcome!" }],
  hire: () => [
    { text: 'Excellent decision.', tone: 'accent' },
    { text: <>Send a message to {link(`mailto:${profile.email}`, profile.email)} and let&apos;s talk.</> },
  ],
  sudo: () => [{ text: "Permission denied. But you don't need root here: try 'hire'.", tone: 'error' }],
  tour: () => {
    novaEmit('start-tour')
    return [{ text: `Summoning ${BOT_NAME}… taking you back to the start.`, tone: 'accent' }]
  },
}

const COMPLETIONS = [...Object.keys(COMMANDS).filter((c) => c !== 'sudo'), 'clear', ...SECTIONS.map((s) => `goto ${s}`)]

const WELCOME = [
  { text: 'TP-OS v2026.12 (interactive portfolio shell)', tone: 'accent' },
  { text: "Type 'help' to see what you can do, or tap a suggestion below.", tone: 'muted' },
]

const TONES = {
  accent: 'text-emerald-300',
  muted: 'text-zinc-500',
  error: 'text-rose-400',
}

export default function Terminal() {
  const [lines, setLines] = useState(WELCOME)
  const [value, setValue] = useState('')
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const outputRef = useRef(null)
  const inputRef = useRef(null)
  const sectionRef = useRef(null)

  // The terminal window tips back in 3D and straightens as you scroll to it.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'center center'] })
  const rotateX = useTransform(scrollYProgress, [0, 1], [28, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [0.88, 1])

  // Nova can type a command in, one key at a time, then run it.
  const typingTimers = useRef([])
  useEffect(() => () => typingTimers.current.forEach(clearTimeout), [])
  useNovaEvent('terminal-run', (command) => {
    typingTimers.current.forEach(clearTimeout)
    typingTimers.current = [...command].map((_, i) =>
      setTimeout(() => setValue(command.slice(0, i + 1)), 70 * (i + 1)),
    )
    typingTimers.current.push(
      setTimeout(() => {
        run(command)
        setValue('')
      }, 70 * command.length + 300),
    )
  })

  useEffect(() => {
    const el = outputRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  function run(raw) {
    const input = raw.trim()
    if (!input) return
    const [cmd, ...args] = input.toLowerCase().split(/\s+/)
    setHistory((h) => [input, ...h].slice(0, 30))
    setHistoryIndex(-1)

    if (cmd === 'clear') {
      setLines([])
      return
    }

    let output
    if (cmd === 'goto') {
      const target = args[0]
      if (SECTIONS.includes(target)) {
        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })
        output = [{ text: `Jumping to ${target}…`, tone: 'accent' }]
      } else {
        output = [{ text: `Unknown section '${target ?? ''}'. Try: ${SECTIONS.join(', ')}`, tone: 'error' }]
      }
    } else if (COMMANDS[cmd]) {
      output = COMMANDS[cmd]()
    } else {
      output = [{ text: `command not found: ${cmd}. Type 'help' for a list.`, tone: 'error' }]
    }

    setLines((prev) => [...prev, { text: input, tone: 'input' }, ...output])
  }

  function handleSubmit(event) {
    event.preventDefault()
    run(value)
    setValue('')
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault()
      const next = Math.min(historyIndex + 1, history.length - 1)
      setHistoryIndex(next)
      setValue(history[next])
    } else if (event.key === 'ArrowDown' && historyIndex >= 0) {
      event.preventDefault()
      const next = historyIndex - 1
      setHistoryIndex(next)
      setValue(next >= 0 ? history[next] : '')
    } else if (event.key === 'Tab' && value.trim()) {
      const match = COMPLETIONS.find((c) => c.startsWith(value.trim().toLowerCase()))
      if (match) {
        event.preventDefault()
        setValue(match)
      }
    }
  }

  return (
    <section id="terminal" ref={sectionRef} className="mx-auto max-w-4xl scroll-mt-24 px-6 py-28">
      <SectionHeading index="04" eyebrow="terminal" title="Talk to my portfolio">
        Prefer the command line? Explore everything from this shell.
      </SectionHeading>

      <div className="perspective-[1200px]">
        <motion.div
          style={{ rotateX, scale }}
          className="origin-bottom overflow-hidden rounded-2xl border border-emerald-400/25 bg-black/80 shadow-[0_0_60px_rgb(52_211_153/0.12)] backdrop-blur"
          onClick={() => inputRef.current?.focus({ preventScroll: true })}
        >
          <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-3">
            <span className="size-3 rounded-full bg-zinc-700" />
            <span className="size-3 rounded-full bg-zinc-700" />
            <span className="size-3 rounded-full bg-emerald-400" />
            <span className="ml-3 flex items-center gap-2 font-mono text-xs text-zinc-500">
              <TerminalSquare className="size-3.5" aria-hidden />
              visitor@thushidan: ~
            </span>
          </div>

          <div
            ref={outputRef}
            className="h-80 overflow-y-auto p-5 font-mono text-[13px] leading-relaxed sm:text-sm"
          >
            <div role="log" aria-live="polite" aria-label="Terminal output">
            {lines.map((line, i) =>
              line.tone === 'input' ? (
                <p key={i} className="mt-3 text-white first:mt-0">
                  <span className="text-emerald-400">❯ </span>
                  {line.text}
                </p>
              ) : (
                <p key={i} className={`whitespace-pre-wrap ${TONES[line.tone] ?? 'text-zinc-300'}`}>
                  {line.text}
                </p>
              ),
            )}
            </div>
            <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
              <label htmlFor="terminal-input" className="text-emerald-400">
                ❯<span className="sr-only">Type a command</span>
              </label>
              <input
                id="terminal-input"
                ref={inputRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="type a command…"
                className="w-full bg-transparent text-white caret-emerald-400 outline-none placeholder:text-zinc-600 focus-visible:outline-none"
              />
            </form>
          </div>
        </motion.div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {SUGGESTIONS.map((cmd) => (
          <motion.button
            key={cmd}
            type="button"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => run(cmd)}
            className="rounded-lg border border-white/10 bg-zinc-950/70 px-3 py-1.5 font-mono text-xs text-zinc-400 transition-colors hover:border-emerald-400/40 hover:text-emerald-300"
          >
            {cmd}
          </motion.button>
        ))}
      </div>
    </section>
  )
}
