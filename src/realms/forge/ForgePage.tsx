import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '../../components/ui/Button'
import { pages } from '../../data/realms'
import { allStars, constellations } from '../../data/skillMap'
import { useRealmPage } from '../../hooks/useRealmPage'
import A11yLantern from './A11yLantern'
import DesignAlchemy from './DesignAlchemy'
import SkillConstellation from './SkillConstellation'

const SECTION_TITLE = 'text-[clamp(1.6rem,1.6vw+1.1rem,2.4rem)] font-bold text-bone'

// The Arcane Forge (skills): the skill constellation, Design Alchemy (Rune
// Shard 1) and the accessibility lantern.
export default function ForgePage() {
  useRealmPage('forge')
  const page = pages.forge

  return (
    <div className="mx-auto max-w-7xl px-5 pt-24 pb-28 sm:px-8 lg:pt-28">
      <header className="max-w-3xl">
        <p className="font-display text-sm font-bold tracking-[0.3em] text-frost uppercase">{page.kind}</p>
        <h1 className="text-glow mt-3 text-realm font-bold text-bone">{page.name}</h1>
        <p className="mt-4 text-lead text-bone">
          {allStars.length} skills in {constellations.length} constellations, a cauldron that turns design
          into working code, and a lantern that shows how this page was built to be accessible.
        </p>
      </header>

      <section aria-labelledby="forge-sky" className="mt-12">
        <h2 id="forge-sky" className={SECTION_TITLE}>
          The skill constellation
        </h2>
        <p className="mt-2 mb-6 max-w-3xl text-bone">
          Every star is a skill. Light one to see the kingdoms on his road where he used it. The dimmer blue
          stars are apprentice spells: still growing.
        </p>
        <SkillConstellation />
      </section>

      <section aria-labelledby="forge-alchemy" className="mt-24">
        <h2 id="forge-alchemy" className={SECTION_TITLE}>
          Design Alchemy
        </h2>
        <p className="mt-2 mb-8 max-w-3xl text-bone">
          A Figma frame, a set of colour tokens and a type scale go in. A real, working component comes out.
          Brew it to earn this realm&apos;s rune shard.
        </p>
        <DesignAlchemy />
      </section>

      <section aria-labelledby="forge-lantern" className="mt-24">
        <h2 id="forge-lantern" className={SECTION_TITLE}>
          The accessibility lantern
        </h2>
        <p className="mt-2 mb-6 max-w-3xl text-bone">
          He audits interfaces with tools like WAVE and GTmetrix. Light the lantern to run the same kind of
          checks on this page, live: contrast ratios, heading levels, image text and focus order.
        </p>
        <A11yLantern />
      </section>

      <nav aria-label="Onward" className="mt-24 flex flex-wrap items-center gap-3">
        <ButtonLink to="/road">
          Walk the Kingdom Road
          <ArrowRight className="size-4" aria-hidden />
        </ButtonLink>
        <ButtonLink to="/" variant="secondary">
          Back to the camp
        </ButtonLink>
      </nav>
    </div>
  )
}
