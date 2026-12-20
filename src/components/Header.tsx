import { motion } from 'framer-motion'
import { useNav } from '../app/context'
import { owner } from '../data/content'
import { order, pad } from '../data/sections'
import { EASE } from '../lib/motion'

// A label that rolls up to an ember copy of itself on hover.
function Roll({ children }: { children: string }) {
  return (
    <span className="relative block overflow-hidden">
      <span className="block transition-transform duration-500 ease-expo group-hover:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden
        className="absolute inset-0 block translate-y-full text-ember transition-transform duration-500 ease-expo group-hover:translate-y-0"
      >
        {children}
      </span>
    </span>
  )
}

export default function Header() {
  const { section, go, ready, menuOpen, setMenuOpen } = useNav()
  const show = ready ? 'show' : 'hidden'

  return (
    <motion.header
      className={`absolute inset-x-0 top-0 flex h-18 items-center justify-between px-5 md:h-24 md:px-10 ${menuOpen ? 'z-[45]' : 'z-30'}`}
      initial="hidden"
      animate={show}
      variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.3 } } }}
    >
      <h1 className="sr-only">
        {owner.name}, {owner.roles}
      </h1>
      <motion.a
        href="#home"
        onClick={(event) => {
          event.preventDefault()
          go('home')
        }}
        className="group flex items-start text-[1.3rem] font-bold tracking-tight md:text-[1.55rem]"
        variants={{
          hidden: { opacity: 0, y: -16 },
          show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
        }}
      >
        <Roll>{owner.first}</Roll>
        <span aria-hidden className="mt-[0.2em] ml-0.5 text-[0.55em] leading-none text-ember">
          ®
        </span>
      </motion.a>

      <nav
        aria-label="Sections"
        className={`hidden transition-opacity duration-300 lg:block ${menuOpen ? 'invisible opacity-0' : ''}`}
      >
        <ul className="flex items-center gap-[clamp(1.75rem,3.6vw,4.5rem)]">
          {order.map((item) => {
            const active = item.id === section
            return (
              <motion.li
                key={item.id}
                variants={{
                  hidden: { opacity: 0, y: -16 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
                }}
              >
                <a
                  href={`#${item.id}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault()
                    go(item.id)
                  }}
                  className={`group relative flex items-start gap-1 py-2 text-[0.98rem] transition-colors ${
                    active ? 'text-bone' : 'text-bone/75 hover:text-bone'
                  }`}
                >
                  <Roll>{item.label}</Roll>
                  {item.count !== undefined && (
                    <span className="text-[0.68rem] text-smoke tabular-nums">({pad(item.count)})</span>
                  )}
                  <span className="absolute inset-x-0 bottom-1 h-px bg-bone/25" />
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-0 bottom-1 h-[2px] bg-ember"
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    />
                  )}
                </a>
              </motion.li>
            )
          })}
        </ul>
      </nav>

      <motion.button
        type="button"
        aria-expanded={menuOpen}
        aria-controls="menu"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        onClick={() => setMenuOpen(!menuOpen)}
        className="group relative z-50 grid size-12 place-items-center"
        variants={{
          hidden: { opacity: 0, y: -16 },
          show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
        }}
      >
        <span className="relative block h-3 w-9">
          <motion.span
            className="absolute right-0 top-0 h-[2px] w-9 bg-bone"
            animate={menuOpen ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          />
          <motion.span
            className="absolute bottom-0 right-0 h-[2px] bg-bone"
            animate={menuOpen ? { rotate: -45, y: -5, width: 36 } : { rotate: 0, y: 0, width: 24 }}
            transition={{ duration: 0.5, ease: EASE }}
          />
        </span>
      </motion.button>
    </motion.header>
  )
}
