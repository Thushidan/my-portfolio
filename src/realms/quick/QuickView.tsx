import { ArrowLeft, Download, Mail, Printer } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '../../components/ui/Button'
import { buttonClasses } from '../../components/ui/buttonClasses'
import { kingdoms, owner, referencesNote, skills } from '../../data/content'
import { useRealmPage } from '../../hooks/useRealmPage'

const cvHref = `${import.meta.env.BASE_URL}${owner.cvFile.replace(/^\//, '')}`
const cvRequest = `mailto:${owner.email}?subject=${encodeURIComponent('CV request')}`

// Most recent role first, as recruiters expect.
const experience = [...kingdoms].reverse()

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} className="mt-12 print:mt-6">
      <h2
        id={`${id}-title`}
        className="border-b border-ash/20 pb-2 text-2xl font-bold text-venom print:text-lg"
      >
        {title}
      </h2>
      <div className="mt-5 print:mt-3">{children}</div>
    </section>
  )
}

// The Traveller's shortcut: everything a recruiter needs on one plain, fast,
// printable page. No animation, no game.
export default function QuickView() {
  useRealmPage('quick')

  return (
    <div className="min-h-svh bg-obsidian print:min-h-0 print:bg-white">
      <div className="print-plain mx-auto max-w-3xl px-5 pt-8 pb-16 sm:px-8">
        <nav aria-label="Back" className="no-print">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-1 font-semibold text-frost hover:text-bone"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Return to the magical realm
          </Link>
        </nav>

        <header className="mt-8 print:mt-0">
          <h1 className="text-4xl font-bold text-bone sm:text-5xl print:text-3xl">{owner.name}</h1>
          <p className="mt-2 text-lead font-semibold text-venom">{owner.realTitle}</p>
          <p className="mt-1 text-bone">{owner.location}</p>

          <ul aria-label="Contact" className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <a
                href={`mailto:${owner.email}`}
                className="text-frost underline underline-offset-4 hover:text-bone"
              >
                {owner.email}
              </a>
            </li>
            <li>
              <a
                href={owner.links.linkedin}
                className="text-frost underline underline-offset-4 hover:text-bone"
              >
                LinkedIn
              </a>
            </li>
            <li>
              <a
                href={owner.links.behance}
                className="text-frost underline underline-offset-4 hover:text-bone"
              >
                Behance
              </a>
            </li>
          </ul>

          <div className="no-print mt-7 flex flex-wrap gap-3">
            {__HAS_CV__ ? (
              <a href={cvHref} download className={buttonClasses('primary')}>
                <Download className="size-4" aria-hidden />
                Download CV (PDF)
              </a>
            ) : (
              <a href={cvRequest} className={buttonClasses('primary')}>
                <Mail className="size-4" aria-hidden />
                Request my CV by email
              </a>
            )}
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer className="size-4" aria-hidden />
              Print or save as PDF
            </Button>
          </div>
        </header>

        <Section id="profile" title="Profile">
          <p className="text-bone">{owner.profile}</p>
        </Section>

        <Section id="skills" title="Skills">
          <dl className="space-y-3">
            {Object.entries(skills).map(([id, group]) => (
              <div key={id} className="grid gap-x-6 sm:grid-cols-[13rem_1fr] print:grid-cols-[11rem_1fr]">
                <dt className="font-bold text-frost">{group.plain}</dt>
                <dd className="text-bone">{group.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="experience" title="Experience">
          <div className="space-y-9 print:space-y-5">
            {experience.map((job) => (
              <article key={job.id} className="border-l-2 border-venom/50 pl-5">
                <h3 className="text-xl font-bold text-bone print:text-base">{job.role}</h3>
                <p className="mt-1 text-bone">
                  <span className="font-semibold text-frost">{job.company}</span>
                  <span aria-hidden> · </span>
                  <span className="sr-only">, </span>
                  {job.period}
                </p>
                <p className="mt-2 text-ash italic">{job.about}</p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-bone marker:text-venom">
                  {job.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-ash">
                  <span className="font-semibold text-bone">Stack:</span> {job.stack.join(', ')}
                </p>
              </article>
            ))}
          </div>
        </Section>

        <Section id="education" title="Education">
          <p className="text-bone">{owner.education}</p>
        </Section>

        <Section id="references" title="References">
          <p className="text-bone">{referencesNote}</p>
        </Section>

        <p className="no-print mt-14">
          <Link to="/" className={buttonClasses('secondary')}>
            Return to the magical realm
          </Link>
        </p>
      </div>
    </div>
  )
}
