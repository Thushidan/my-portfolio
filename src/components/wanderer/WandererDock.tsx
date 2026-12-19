import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { realmHints } from '../../data/dialogue'
import { isRealm, pageForPath, type RealmId } from '../../data/realms'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useFx } from '../../store/useFx'
import DialogueBox from './DialogueBox'
import LumenBust from './LumenBust'
import { useDialogue } from './useDialogue'

function Dock({ realm }: { realm: RealmId }) {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [cheering, setCheering] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const box = useRef<HTMLElement>(null)
  const panelId = useId()
  const dialogue = useDialogue(realmHints[realm], { animate: !reduce, canSpeak: open })

  // Lumen celebrates whenever a rune shard is found.
  useEffect(() => {
    let timer = 0
    const unsubscribe = useFx.subscribe((state, previous) => {
      if (state.cheer === previous.cheer) return
      setCheering(true)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setCheering(false), 2600)
    })
    return () => {
      unsubscribe()
      window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (open) box.current?.focus({ preventScroll: true })
  }, [open])

  const close = () => {
    setOpen(false)
    button.current?.focus()
  }

  const toggle = () => {
    if (open) return close()
    dialogue.restart(true)
    setOpen(true)
  }

  const state = cheering ? 'celebrate' : open && dialogue.typing ? 'active' : 'idle'

  return (
    <div data-hud className="fixed bottom-3 left-3 z-40 sm:bottom-6 sm:left-6">
      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            role="region"
            aria-label="Lumen's hints"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.15 } }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') close()
            }}
            className="absolute bottom-[calc(100%+0.75rem)] left-0 w-[min(24rem,calc(100vw-1.5rem))] origin-bottom-left"
          >
            <DialogueBox
              ref={box}
              dialogue={dialogue}
              speaker="Lumen"
              actions={
                <button
                  type="button"
                  onClick={close}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-ash transition-colors hover:bg-crypt hover:text-bone"
                >
                  <X className="size-4" aria-hidden />
                  Close
                </button>
              }
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cheering && !open && (
          <motion.p
            aria-hidden
            initial={{ opacity: 0, x: -6, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-3 left-[calc(100%+0.6rem)] rounded-xl border border-toxic/50 bg-obsidian/95 px-3 py-1.5 font-display text-sm font-bold whitespace-nowrap text-toxic"
          >
            A rune shard!
          </motion.p>
        )}
      </AnimatePresence>

      <button
        ref={button}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label="Ask Lumen for a hint"
        className={`grid size-16 place-items-center overflow-hidden rounded-full border bg-obsidian/90 shadow-[0_0_30px_rgb(43_228_127/0.2)] backdrop-blur-md transition-[border-color,box-shadow] hover:border-venom ${
          cheering ? 'border-toxic shadow-[0_0_40px_rgb(163_255_79/0.45)]' : 'border-venom/40'
        }`}
      >
        <LumenBust state={state} size={56} label="Lumen, the Wanderer" />
      </button>
    </div>
  )
}

// Lumen, small, in the bottom-left corner of every realm: click for hints about
// the realm you're in. (At the camp he stands in the scene instead.)
export default function WandererDock() {
  const { pathname } = useLocation()
  const page = pageForPath(pathname)
  if (!page || !isRealm(page.id)) return null
  return <Dock key={page.id} realm={page.id} />
}
