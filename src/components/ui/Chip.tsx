import type { ReactNode } from 'react'

export default function Chip({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-venom/30 bg-moss/50 px-3 py-1 text-sm text-bone ${className}`}
    >
      {children}
    </span>
  )
}
