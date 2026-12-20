import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowUp, ArrowUpRight } from 'lucide-react'
import { useNav } from '../app/context'
import { owner } from '../data/content'
import { order, pad, SECTION_IDS } from '../data/sections'
import { useClock } from '../hooks/useClock'
import { EASE } from '../lib/motion'

const STEP =
  'grid size-11 place-items-center rounded-full border border-bone/20 text-bone transition-colors hover:border-ember hover:bg-ember hover:text-ink disabled:pointer-events-none disabled:opacity-30'

export default function BottomBar() {
  const { section, next, prev, go, ready } = useNav()
  const index = SECTION_IDS.indexOf(section)
  const time = useClock(owner.timeZone)

  return (
    <motion.div
      className="absolute inset-x-0 bottom-0 z-30 flex h-16 items-center justify-between gap-4 px-5 md:px-10"
      initial={{ opacity: 0, y: 20 }}
      animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={prev}
          disabled={index === 0}
          aria-label="Previous section"
          className={STEP}
        >
          <ArrowUp className="size-4" aria-hidden />
        </button>
        <p className="label flex items-center gap-1.5 whitespace-nowrap tabular-nums">
          <span className="sr-only">Section</span>
          <span className="relative inline-block h-4 w-5 overflow-hidden text-bone">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={index}
                className="absolute inset-0"
                initial={{ y: '100%' }}
                animate={{ y: '0%' }}
                exit={{ y: '-100%' }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                {pad(index + 1)}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="text-smoke">
            <span className="sr-only">of</span>
            <span aria-hidden>/</span> {pad(SECTION_IDS.length)}
          </span>
        </p>
        <button
          type="button"
          onClick={next}
          disabled={index === SECTION_IDS.length - 1}
          aria-label="Next section"
          className={STEP}
        >
          <ArrowDown className="size-4" aria-hidden />
        </button>
        {/* One mark per section; the current one glows. */}
        <ol className="ml-2 hidden items-center gap-1.5 md:flex">
          {order.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => go(item.id)}
                aria-label={`Go to ${item.label}`}
                aria-current={i === index ? 'step' : undefined}
                className="group grid h-11 place-items-center px-0.5"
              >
                <span
                  className={`block h-[3px] rounded-full transition-all duration-500 ${
                    i === index ? 'w-8 bg-ember' : 'w-3 bg-bone/25 group-hover:bg-bone/60'
                  }`}
                />
              </button>
            </li>
          ))}
        </ol>
      </div>

      <p className="label hidden text-smoke xl:block">
        {owner.location} · <span className="text-bone tabular-nums">{time || '--:--'}</span> GMT+5:30
      </p>

      <ul className="hidden items-center gap-6 sm:flex">
        {[
          ['LinkedIn', owner.links.linkedin],
          ['Behance', owner.links.behance],
        ].map(([name, href]) => (
          <li key={name}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="label group inline-flex min-h-11 items-center gap-1 text-bone/85 hover:text-ember"
            >
              {name}
              <ArrowUpRight
                className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden
              />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </motion.div>
  )
}
