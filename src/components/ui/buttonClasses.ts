export type Variant = 'primary' | 'secondary' | 'ghost'

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-venom text-void font-bold shadow-[0_0_24px_rgb(43_228_127/0.35)] hover:bg-toxic hover:shadow-[0_0_40px_rgb(43_228_127/0.6)]',
  secondary:
    'border border-spectral/60 text-frost hover:border-frost hover:bg-spectral/10 hover:shadow-[0_0_24px_rgb(59_164_255/0.3)]',
  ghost: 'text-bone underline-offset-4 hover:text-venom hover:underline',
}

// Shared by <Button>, <ButtonLink> and plain <a> elements that should look like buttons.
export function buttonClasses(variant: Variant = 'primary', className = '') {
  return `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-base transition-[color,background-color,box-shadow,border-color] duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`
}
