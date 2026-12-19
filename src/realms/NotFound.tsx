import { ButtonLink } from '../components/ui/Button'
import { useEffect } from 'react'
import RuneGlyph from '../components/ui/RuneGlyph'

export default function NotFound() {
  useEffect(() => {
    document.title = 'Lost in the mist | Thushidan Pathmanathan'
  }, [])

  return (
    <section className="mx-auto flex min-h-[85svh] max-w-2xl flex-col items-center justify-center px-6 pt-28 pb-16 text-center">
      <RuneGlyph rune="sight" className="size-14 text-spectral" />
      <h1 className="mt-6 text-realm font-bold text-bone">Lost in the mist</h1>
      <p className="mt-4 text-lead text-bone">
        This path leads nowhere. The camp fire is still burning, though.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink to="/">Return to the camp</ButtonLink>
        <ButtonLink to="/quick" variant="secondary">
          Read the plain CV
        </ButtonLink>
      </div>
    </section>
  )
}
