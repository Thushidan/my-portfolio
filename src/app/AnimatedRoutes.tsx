import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { Suspense } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import RuneGlyph from '../components/ui/RuneGlyph'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { notFound, routes } from './routes'

// Both variant sets end in the same resting state, so the server's HTML and the
// browser's first render agree whichever one the visitor's motion setting picks.
// (No CSS filter here: it would pin the pages' fixed layers, such as the 3D world,
// to the moving page.)
const rest = { opacity: 1, scale: 1 }

const swirl: Variants = {
  initial: { opacity: 0, scale: 0.97 },
  enter: { ...rest, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, scale: 1.02, transition: { duration: 0.2 } },
}

const fade: Variants = {
  initial: { ...rest, opacity: 0 },
  enter: { ...rest, transition: { duration: 0.2 } },
  exit: { ...rest, opacity: 0, transition: { duration: 0.15 } },
}

function RealmLoading() {
  return (
    <div role="status" className="grid min-h-[70svh] place-items-center text-frost">
      <span className="flex flex-col items-center gap-3">
        <RuneGlyph rune="weave" className="size-10 animate-rune-pulse text-venom" />
        Opening the realm…
      </span>
    </div>
  )
}

export default function AnimatedRoutes() {
  const location = useLocation()
  const reduce = useReducedMotion()

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        variants={reduce ? fade : swirl}
        initial="initial"
        animate="enter"
        exit="exit"
      >
        <Suspense fallback={<RealmLoading />}>
          <Routes location={location}>
            {routes.map(({ path, Page }) => (
              <Route key={path} path={path} element={<Page />} />
            ))}
            <Route path="*" element={<notFound.Page />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  )
}
