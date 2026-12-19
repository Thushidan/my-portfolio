import GrimoireCard from '../components/ui/GrimoireCard'
import { ButtonLink } from '../components/ui/Button'
import RuneGlyph, { type RuneName } from '../components/ui/RuneGlyph'
import { pages, type RealmId } from '../data/realms'
import { useRealmPage } from '../hooks/useRealmPage'

// Stand-in for a realm that is built in a later phase.
export default function RealmPlaceholder({ id, rune }: { id: RealmId; rune: RuneName }) {
  useRealmPage(id)
  const page = pages[id]

  return (
    <section className="mx-auto flex min-h-[85svh] max-w-4xl flex-col justify-center px-6 pt-28 pb-16">
      <p className="font-display text-sm font-bold tracking-[0.3em] text-frost uppercase">{page.kind}</p>
      <h1 className="text-glow mt-3 text-realm font-bold text-bone">{page.name}</h1>
      <p className="mt-4 text-lead text-bone">{page.summary}</p>

      <GrimoireCard rune={rune} torn className="mt-10">
        <h2 className="text-xl font-bold text-venom sm:text-2xl">This realm is still being conjured</h2>
        <p className="mt-2 text-ash">When the spell is complete, you will find:</p>
        <ul className="mt-5 space-y-3">
          {page.upcoming?.map((item) => (
            <li key={item} className="flex gap-3">
              <RuneGlyph rune={rune} className="mt-1 size-5 shrink-0 text-spectral" />
              {item}
            </li>
          ))}
        </ul>
      </GrimoireCard>

      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink to="/quick">Read the plain CV now</ButtonLink>
        <ButtonLink to="/" variant="secondary">
          Back to the camp
        </ButtonLink>
      </div>
    </section>
  )
}
