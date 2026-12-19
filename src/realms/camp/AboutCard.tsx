import { ButtonLink } from '../../components/ui/Button'
import GrimoireCard from '../../components/ui/GrimoireCard'
import { kingdoms, owner } from '../../data/content'

const current = kingdoms[kingdoms.length - 1]

// "About the traveller": the profile and education, below the camp scene.
export default function AboutCard() {
  const facts = [
    { term: 'Current quest', detail: `${current.role}, ${current.company}` },
    { term: 'Path of study', detail: owner.education },
    { term: 'Home realm', detail: owner.location },
  ]
  return (
    <GrimoireCard as="article" rune="sight" torn aria-labelledby="about-title" className="bg-obsidian/90">
      <p className="font-display text-xs font-bold tracking-[0.3em] text-frost uppercase">Grimoire entry</p>
      <h2 id="about-title" className="mt-2 text-3xl font-bold text-bone sm:text-4xl">
        About the traveller
      </h2>
      <p className="mt-4 max-w-3xl text-lead text-bone">{owner.profile}</p>
      <dl className="mt-7 grid gap-5 sm:grid-cols-3">
        {facts.map((fact) => (
          <div key={fact.term}>
            <dt className="text-sm text-ash">{fact.term}</dt>
            <dd className="mt-1 font-semibold text-bone">{fact.detail}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink to="/road">Follow his journey</ButtonLink>
        <ButtonLink to="/quick" variant="secondary">
          Read the plain CV
        </ButtonLink>
      </div>
    </GrimoireCard>
  )
}
