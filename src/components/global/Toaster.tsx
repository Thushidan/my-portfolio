import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect } from 'react'
import { useFx, type Toast } from '../../store/useFx'
import RuneGlyph from '../ui/RuneGlyph'

const SHOW_MS = 6500

function ToastCard({ toast }: { toast: Toast }) {
  const dismiss = useFx((state) => state.dismiss)

  useEffect(() => {
    const id = window.setTimeout(() => dismiss(toast.id), SHOW_MS)
    return () => window.clearTimeout(id)
  }, [dismiss, toast.id])

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
      className="grimoire-border pointer-events-auto flex w-[min(24rem,calc(100vw-1.5rem))] items-start gap-3 rounded-2xl py-3 pr-2 pl-4 shadow-[0_0_40px_rgb(163_255_79/0.18)]"
    >
      <span
        aria-hidden
        className="mt-0.5 grid size-8 shrink-0 rotate-45 place-items-center rounded-md border border-venom bg-moss glow-venom"
      >
        <RuneGlyph rune="spark" className="size-4 -rotate-45 text-toxic" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display font-bold text-toxic">{toast.title}</p>
        {toast.body && <p className="text-sm text-bone">{toast.body}</p>}
      </div>
      <button
        type="button"
        onClick={() => dismiss(toast.id)}
        aria-label="Dismiss"
        className="grid size-11 shrink-0 place-items-center rounded-full text-ash transition-colors hover:text-bone"
      >
        <X className="size-4" aria-hidden />
      </button>
    </motion.li>
  )
}

// Brief notices (a rune shard found…). The list is a polite live region, so
// screen readers hear each one; every notice can also be dismissed.
export default function Toaster() {
  const toasts = useFx((state) => state.toasts)
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-20 z-50 px-3 sm:top-24"
    >
      <ol className="flex flex-col items-center gap-2">
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <ToastCard key={toast.id} toast={toast} />
          ))}
        </AnimatePresence>
      </ol>
    </div>
  )
}
