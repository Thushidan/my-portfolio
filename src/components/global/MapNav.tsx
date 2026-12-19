import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Map as MapIcon, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import WorldMap from './WorldMap'

const ease = [0.16, 1, 0.3, 1] as const

// The grimoire map: the site's main navigation. Radix Dialog traps focus while
// it is open, closes with Esc and hands focus back to the button afterwards.
export default function MapNav() {
  const [open, setOpen] = useState(false)
  const travelled = useRef(false)
  const { pathname } = useLocation()
  const currentPath = pathname.replace(/\/+$/, '') || '/'

  function travel() {
    travelled.current = true
    setOpen(false)
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <motion.button
          data-hud
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
          className="fixed right-3 bottom-3 z-40 flex items-center gap-2 rounded-full border border-venom/40 bg-obsidian/90 py-1.5 pr-5 pl-1.5 text-bone shadow-[0_0_30px_rgb(43_228_127/0.2)] backdrop-blur-md transition-colors hover:border-venom sm:right-6 sm:bottom-6"
        >
          <span className="grid size-11 place-items-center rounded-full bg-moss text-venom">
            <MapIcon className="size-5" aria-hidden />
          </span>
          <span className="font-display text-sm font-bold tracking-wide">Map</span>
        </motion.button>
      </Dialog.Trigger>

      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-void/80 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              asChild
              forceMount
              onCloseAutoFocus={(event) => {
                // After travelling, focus belongs to the new page, not the map button.
                if (travelled.current) event.preventDefault()
                travelled.current = false
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.4, ease } }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
                className="grimoire-border fixed top-1/2 left-1/2 z-50 max-h-[calc(100svh-1.5rem)] w-[min(64rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl p-4 sm:p-6"
              >
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div>
                    <Dialog.Title className="font-display text-2xl font-bold text-bone sm:text-3xl">
                      The Grimoire Map
                    </Dialog.Title>
                    <Dialog.Description className="mt-1 text-ash">
                      Choose where to travel. A green seal marks each realm you have visited.
                    </Dialog.Description>
                  </div>
                  <Dialog.Close
                    aria-label="Close the map"
                    className="grid size-11 shrink-0 place-items-center rounded-full border border-ash/30 text-bone transition-colors hover:border-venom hover:text-venom"
                  >
                    <X className="size-5" aria-hidden />
                  </Dialog.Close>
                </div>

                <WorldMap currentPath={currentPath} onTravel={travel} />

                <p className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-ash">
                  <span>Tip: press Esc to close the map.</span>
                  <Link
                    to="/quick"
                    onClick={travel}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold text-frost hover:text-bone"
                  >
                    In a hurry? Take the Traveller&apos;s shortcut{' '}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </p>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
