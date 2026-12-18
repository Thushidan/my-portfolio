import { ArrowUp } from 'lucide-react'
import { profile } from '../data/profile'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-zinc-500 sm:flex-row">
        <p>
          © {YEAR} {profile.name}
        </p>
        <p className="font-mono text-xs">Built with React, Tailwind CSS and Framer Motion</p>
        <a
          href="#top"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-emerald-300"
        >
          Back to top <ArrowUp className="size-4" />
        </a>
      </div>
    </footer>
  )
}
