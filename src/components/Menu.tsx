import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownToLine, ArrowUpRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useNav } from '../app/context'
import { owner } from '../data/content'
import { order, pad } from '../data/sections'
import { asset } from '../lib/assets'
import { CURTAIN, EASE } from '../lib/motion'

const FOCUSABLE = 'a[href], button:not([disabled])'

// The full-screen menu: every section in huge type, plus contact links.
// It opens from the menu button as a growing circle, traps focus and closes on Escape.
export default function Menu() {
  const { section, go, menuOpen, setMenuOpen } = useNav()
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const opener = document.activeElement as HTMLElement | null
    panel.current?.querySelector<HTMLElement>('[aria-current="page"], a')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
      if (event.key !== 'Tab' || !panel.current) return
      // Keep Tab inside the menu (and on the close button, which sits above it).
      const toggle = document.querySelector<HTMLElement>('[aria-controls="menu"]')
      const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE), ...(toggle ? [toggle] : [])]
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (opener?.isConnected) opener.focus()
    }
  }, [menuOpen, setMenuOpen])

  return (
    <AnimatePresence>
      {menuOpen && (
        <motion.div
          ref={panel}
          id="menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="absolute inset-0 z-40 flex flex-col overflow-y-auto bg-coal px-5 pt-24 pb-8 md:px-10 md:pt-32"
          initial={{ clipPath: 'circle(0% at calc(100% - 3.5rem) 3rem)' }}
          animate={{ clipPath: 'circle(150% at calc(100% - 3.5rem) 3rem)' }}
          exit={{ clipPath: 'circle(0% at calc(100% - 3.5rem) 3rem)' }}
          transition={{ duration: 0.9, ease: CURTAIN }}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_85%_100%,rgb(226_58_28/0.35),transparent_70%)]" />
          <nav aria-label="Menu" className="relative">
            <motion.ol
              className="flex flex-col"
              initial="hidden"
              animate="show"
              exit="hidden"
              variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.25 } } }}
            >
              {order.map((item, i) => {
                const active = item.id === section
                return (
                  <li key={item.id} className="overflow-hidden border-b border-bone/10">
                    <motion.a
                      href={`#${item.id}`}
                      aria-current={active ? 'page' : undefined}
                      onClick={(event) => {
                        event.preventDefault()
                        setMenuOpen(false)
                        go(item.id)
                      }}
                      className={`group flex items-baseline gap-4 py-2 md:gap-8 ${active ? 'text-ember' : 'text-bone'}`}
                      variants={{
                        hidden: { y: '100%' },
                        show: { y: '0%', transition: { duration: 0.9, ease: EASE } },
                      }}
                    >
                      <span className="label w-8 text-smoke tabular-nums">{pad(i + 1)}</span>
                      <span className="display text-[clamp(2.6rem,7.5vh,6.5rem)] transition-transform duration-500 ease-expo group-hover:translate-x-4 group-hover:text-ember">
                        {item.label}
                      </span>
                      {item.count !== undefined && (
                        <span className="label text-smoke tabular-nums">({pad(item.count)})</span>
                      )}
                    </motion.a>
                  </li>
                )
              })}
            </motion.ol>
          </nav>

          <motion.div
            className="relative mt-auto flex flex-wrap items-end justify-between gap-6 pt-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.6, duration: 0.8, ease: EASE } }}
            exit={{ opacity: 0 }}
          >
            <div>
              <p className="label text-smoke">Say hello</p>
              <a
                href={`mailto:${owner.email}`}
                className="mt-1 block text-[clamp(1.1rem,2.2vw,1.8rem)] font-semibold hover:text-ember"
              >
                {owner.email}
              </a>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li>
                <a
                  href={owner.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="label inline-flex min-h-11 items-center gap-1 hover:text-ember"
                >
                  LinkedIn <ArrowUpRight className="size-3.5" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a
                  href={owner.links.behance}
                  target="_blank"
                  rel="noreferrer"
                  className="label inline-flex min-h-11 items-center gap-1 hover:text-ember"
                >
                  Behance <ArrowUpRight className="size-3.5" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a
                  href={asset(owner.cv)}
                  download
                  className="label inline-flex min-h-11 items-center gap-1 hover:text-ember"
                >
                  Download CV <ArrowDownToLine className="size-3.5" aria-hidden />
                  <span className="sr-only">(PDF)</span>
                </a>
              </li>
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
