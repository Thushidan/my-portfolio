import { ArrowUpRight } from 'lucide-react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

type Look = { variant?: 'solid' | 'ghost'; icon?: ReactNode; children: string }

const BASE =
  'group relative isolate inline-flex h-12 shrink-0 items-center gap-3 overflow-hidden rounded-full pr-1.5 pl-6 text-[0.92rem] font-semibold transition-colors duration-500'
const LOOKS = {
  solid: 'bg-ember text-ink hover:text-ink',
  ghost: 'border border-bone/25 text-bone hover:border-bone hover:text-ink',
}

// The label rolls up as a fill rises behind it; the arrow turns.
function Inner({ variant = 'solid', icon, children }: Look) {
  return (
    <>
      <span
        aria-hidden
        className="absolute inset-0 -z-10 translate-y-full rounded-full bg-bone transition-transform duration-500 ease-expo group-hover:translate-y-0"
      />
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 ease-expo group-hover:-translate-y-full">
          {children}
        </span>
        <span
          aria-hidden
          className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-expo group-hover:translate-y-0"
        >
          {children}
        </span>
      </span>
      <span
        className={`grid size-9 place-items-center rounded-full transition-transform duration-500 ease-expo group-hover:rotate-45 ${
          variant === 'solid' ? 'bg-ink text-bone' : 'bg-bone/10 text-bone group-hover:bg-ink'
        }`}
      >
        {icon ?? <ArrowUpRight className="size-4" aria-hidden />}
      </span>
    </>
  )
}

export function ActionButton({
  variant = 'solid',
  icon,
  children,
  className = '',
  ...props
}: Look & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={`${BASE} ${LOOKS[variant]} ${className}`} {...props}>
      <Inner variant={variant} icon={icon}>
        {children}
      </Inner>
    </button>
  )
}

export function ActionLink({
  variant = 'solid',
  icon,
  children,
  className = '',
  ...props
}: Look & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={`${BASE} ${LOOKS[variant]} ${className}`} {...props}>
      <Inner variant={variant} icon={icon}>
        {children}
      </Inner>
      {props.target === '_blank' && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  )
}
