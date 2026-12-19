import { ArrowRight, MapPin } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import Chip from '../../components/ui/Chip'
import RuneGlyph, { type RuneName } from '../../components/ui/RuneGlyph'
import DialogueBox from '../../components/wanderer/DialogueBox'
import { useDialogue } from '../../components/wanderer/useDialogue'
import { owner } from '../../data/content'
import { campDialogue } from '../../data/dialogue'
import { useRealmPage } from '../../hooks/useRealmPage'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { live, useScene } from '../../scene/sceneBus'
import { useGameStore } from '../../store/useGameStore'
import PortalIntro from '../portal/PortalIntro'
import AboutCard from './AboutCard'
import CampArt from './CampArt'
import SceneHost from './SceneHost'

// The five choices are the site's main navigation.
const CHOICES: { label: string; to: string; rune: RuneName }[] = [
  { label: 'Show me his magic (skills)', to: '/forge', rune: 'weave' },
  { label: 'Tell me his journey (experience)', to: '/road', rune: 'tide' },
  { label: 'Show me his creations (work)', to: '/vault', rune: 'vault' },
  { label: "I'd like to send a message", to: '/post', rune: 'spark' },
  { label: "I'm in a hurry", to: '/quick', rune: 'sight' },
]

function Choices({ onFocusChange }: { onFocusChange(focused: boolean): void }) {
  // The lantern light and Lumen's pointing follow the choice under focus.
  const light = (element: HTMLElement) => {
    live.focus = element
    onFocusChange(true)
  }
  const unlight = () => {
    live.focus = null
    onFocusChange(false)
  }
  return (
    <nav aria-labelledby="choices-title">
      <h2 id="choices-title" className="sr-only">
        Where shall we wander first?
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {CHOICES.map((choice) => (
          <li key={choice.to}>
            <Link
              to={choice.to}
              onPointerEnter={(event) => light(event.currentTarget)}
              onPointerLeave={unlight}
              onFocus={(event) => light(event.currentTarget)}
              onBlur={unlight}
              className="group grimoire-border flex min-h-12 items-center gap-3 rounded-xl bg-obsidian/80 px-4 py-2 backdrop-blur-md transition-shadow hover:shadow-[0_0_30px_rgb(43_228_127/0.25)]"
            >
              <RuneGlyph rune={choice.rune} className="size-6 shrink-0 text-venom" />
              <span className="flex-1 text-[0.95rem] leading-snug font-semibold text-bone">
                {choice.label}
              </span>
              <ArrowRight
                className="size-4 text-frost transition-transform group-hover:translate-x-1"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default function CampPage() {
  useRealmPage('camp')
  const introSeen = useGameStore((state) => state.introSeen)
  const reduce = useReducedMotion()
  const arrived = useScene((state) => state.arrived)
  const failed = useScene((state) => state.failed)
  // The flat camp stands in for the 3D one when that can't run (or JS is off).
  const artShown = `transition-opacity duration-700 ${failed ? 'opacity-100' : 'opacity-0 no-js:opacity-100'}`
  const dialogueBox = useRef<HTMLElement>(null)
  const [opening, setOpening] = useState(false)
  const [focused, setFocused] = useState(false)
  // After the portal, Lumen's first line waits for him to walk in (but not forever).
  const [awaitLumen, setAwaitLumen] = useState(false)
  const [patienceOver, setPatienceOver] = useState(false)

  const dialogue = useDialogue(campDialogue, {
    animate: !reduce,
    canSpeak: !awaitLumen || arrived || failed || patienceOver,
  })

  useEffect(() => {
    useScene.getState().setPhase(introSeen ? 'camp' : 'portal')
  }, [introSeen])

  useEffect(() => {
    useScene.getState().setArrived(false)
    return () => {
      live.focus = null
    }
  }, [])

  useEffect(() => {
    if (!awaitLumen) return
    const id = window.setTimeout(() => setPatienceOver(true), 4000)
    return () => window.clearTimeout(id)
  }, [awaitLumen])

  // Lumen points at the choice in focus, talks while a line types out, and points
  // to the choices when he asks where to go.
  const { typing, last, finished } = dialogue
  useEffect(() => {
    const { setLumen } = useScene.getState()
    if (focused) return setLumen('point')
    if (typing) return setLumen('talk')
    if (!last || !finished) return setLumen('idle')
    setLumen('point')
    const id = window.setTimeout(() => setLumen('idle'), 2200)
    return () => window.clearTimeout(id)
  }, [focused, typing, last, finished])

  const onPortalOpened = () => {
    setAwaitLumen(true)
    dialogue.restart(true)
    requestAnimationFrame(() => dialogueBox.current?.focus({ preventScroll: true }))
  }

  return (
    <>
      <SceneHost />
      {(!introSeen || opening) && (
        <PortalIntro
          onOpening={() => setOpening(true)}
          onOpened={onPortalOpened}
          onFinished={() => setOpening(false)}
        />
      )}

      {/* Hidden while the portal is shown to first-time visitors (see index.html). */}
      <div className="intro-new:invisible">
        <section className="mx-auto grid min-h-svh max-w-7xl px-5 pt-24 pb-12 sm:px-8 lg:grid-cols-[minmax(0,40rem)_1fr] lg:pt-28">
          <div className="flex flex-col justify-center gap-5">
            <div>
              <Chip>
                <MapPin className="mr-1.5 size-3.5 text-venom" aria-hidden />
                {owner.location}
              </Chip>
              <h1 className="text-glow mt-4 text-[clamp(2.4rem,3.6vw+1rem,4.25rem)] leading-[1.04] font-bold text-bone">
                {owner.name}
              </h1>
              <p className="mt-3 font-display text-lg leading-snug font-bold sm:text-xl">
                <span className="block text-venom">{owner.title}</span>
                <span className="block text-frost">Senior Software Engineer &amp; UI/UX Engineer</span>
              </p>
              <p className="mt-2 text-lead text-bone">{owner.tagline}</p>
            </div>
            {/* On tall screens, a window onto the camp between the title and Lumen's words. */}
            <div aria-hidden className="h-[34svh] lg:hidden">
              <CampArt className={`h-full w-full ${artShown}`} />
            </div>
            <DialogueBox ref={dialogueBox} dialogue={dialogue} speaker="Lumen" />
            <Choices onFocusChange={setFocused} />
          </div>
          <div aria-hidden className="hidden items-center justify-center lg:flex">
            <CampArt className={`h-[min(60svh,30rem)] w-full ${artShown}`} />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
          <AboutCard />
        </section>
      </div>
    </>
  )
}
