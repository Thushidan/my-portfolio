import { AnimatePresence, motion } from 'framer-motion'
import { Check, Frame, Palette, RotateCcw, Type, type LucideIcon } from 'lucide-react'
import {
  lazy,
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type MouseEvent,
  type RefObject,
} from 'react'
import SceneBoundary from '../../components/three/SceneBoundary'
import { useAwardShard } from '../../hooks/useAwardShard'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useSceneSlot } from '../../hooks/useSceneSlot'
import { useSound } from '../../hooks/useSound'
import { INGREDIENTS, potionColour, type Ingredient, type IngredientId } from './alchemy'
import BrewedCard from './BrewedCard'
import CauldronArt from './CauldronArt'

const CauldronScene = lazy(() => import('../../scene/forge/CauldronScene'))

const ICONS: Record<IngredientId, LucideIcon> = { frame: Frame, tokens: Palette, type: Type }
const LEFT = ['Two ingredients to go.', 'One ingredient to go.', '']

type Point = { x: number; y: number }

function pointOf(event: globalThis.MouseEvent | TouchEvent | PointerEvent): Point | null {
  if ('changedTouches' in event) {
    const touch = event.changedTouches[0]
    return touch ? { x: touch.clientX, y: touch.clientY } : null
  }
  return { x: event.clientX, y: event.clientY }
}

function inside(element: HTMLElement | null, point: Point | null) {
  if (!element || !point) return false
  const rect = element.getBoundingClientRect()
  // The pot fills the middle of its box: a forgiving drop target, not the whole square.
  const insetX = rect.width * 0.12
  const insetY = rect.height * 0.12
  return (
    point.x > rect.left + insetX &&
    point.x < rect.right - insetX &&
    point.y > rect.top + insetY &&
    point.y < rect.bottom - insetY
  )
}

type ShelfItemProps = {
  item: Ingredient
  used: boolean
  pot: RefObject<HTMLDivElement | null>
  onAdd(id: IngredientId, byKeyboard: boolean): void
  onHover(over: boolean): void
}

// One ingredient on the shelf. Drag it into the cauldron, or press it (click,
// tap, Enter or Space) to drop it straight in.
function ShelfItem({ item, used, pot, onAdd, onHover }: ShelfItemProps) {
  const dragged = useRef(false)
  const Icon = ICONS[item.id]

  return (
    <li className="relative">
      <motion.button
        type="button"
        aria-disabled={used}
        drag={!used}
        dragSnapToOrigin
        dragMomentum={false}
        whileDrag={{ scale: 1.06, zIndex: 30, boxShadow: `0 0 40px ${item.colour}66` }}
        onDragStart={() => {
          dragged.current = true
        }}
        onDrag={(event) => onHover(inside(pot.current, pointOf(event)))}
        onDragEnd={(event) => {
          onHover(false)
          if (inside(pot.current, pointOf(event))) onAdd(item.id, false)
          window.setTimeout(() => {
            dragged.current = false
          }, 0)
        }}
        onClick={(event: MouseEvent) => {
          if (dragged.current || used) return
          onAdd(item.id, event.detail === 0)
        }}
        className={`relative flex min-h-16 w-full touch-none items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-[border-color,background-color,opacity] ${
          used
            ? 'cursor-default border-ash/20 bg-obsidian/60 opacity-60'
            : 'cursor-grab border-ash/30 bg-crypt hover:border-venom/60 active:cursor-grabbing'
        }`}
      >
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-xl"
          style={{
            background: `${item.colour}22`,
            color: item.colour,
            boxShadow: used ? undefined : `0 0 16px ${item.colour}44`,
          }}
        >
          {used ? <Check className="size-5" /> : <Icon className="size-5" />}
        </span>
        <span className="min-w-0">
          <span className="block font-semibold text-bone">
            {item.name}
            <span className="sr-only">{used ? ', in the cauldron' : ', add to the cauldron'}</span>
          </span>
          <span className="block text-sm text-ash">{used ? 'In the cauldron' : item.note}</span>
        </span>
      </motion.button>
    </li>
  )
}

// Design Alchemy: brew a Figma frame, colour tokens and a type scale into a real,
// working component. Finishing it earns the Arcane Forge's rune shard.
export default function DesignAlchemy() {
  const reduce = useReducedMotion()
  const sound = useSound()
  const awardShard = useAwardShard()
  const pot = useRef<HTMLDivElement>(null)
  const shelf = useRef<HTMLUListElement>(null)
  const slot = useSceneSlot(pot)
  const [added, setAdded] = useState<IngredientId[]>([])
  const [done, setDone] = useState(false)
  const [over, setOver] = useState(false)
  const [message, setMessage] = useState('')
  // A keyboard brew moves focus to the brewed card once it has appeared.
  const [focusCard, setFocusCard] = useState(false)

  const colour = potionColour(added, done)
  const brewing = added.length === INGREDIENTS.length && !done

  const finish = useEffectEvent(() => {
    setDone(true)
    setMessage('The brew is ready: a working component appeared beside the cauldron.')
    awardShard('forge', pot.current)
  })

  // The last ingredient in: let it land and smoke, then the component appears.
  useEffect(() => {
    if (!brewing) return
    const id = window.setTimeout(finish, reduce ? 0 : 1100)
    return () => window.clearTimeout(id)
  }, [brewing, reduce])

  const add = (id: IngredientId, byKeyboard: boolean) => {
    if (added.includes(id) || done) return
    const next = [...added, id]
    const item = INGREDIENTS.find((ingredient) => ingredient.id === id)!
    setAdded(next)
    setFocusCard(byKeyboard)
    sound.chime(next.length * 2)
    setMessage(
      next.length === INGREDIENTS.length
        ? `${item.name} added. The potion is brewing…`
        : `${item.name} added; the potion changes colour. ${LEFT[next.length - 1]}`,
    )
  }

  const again = () => {
    setAdded([])
    setDone(false)
    setFocusCard(false)
    setMessage('The cauldron is empty again.')
    // "Brew again" disappears with the card, so focus goes back to the shelf.
    shelf.current?.querySelector('button')?.focus()
  }

  return (
    <div className="grid items-center gap-6 lg:grid-cols-[16rem_minmax(0,1fr)_22rem]">
      <div>
        <p className="mb-3 font-display text-sm font-bold tracking-[0.2em] text-frost uppercase">The shelf</p>
        <ul ref={shelf} className="space-y-3">
          {INGREDIENTS.map((item) => (
            <ShelfItem
              key={item.id}
              item={item}
              used={added.includes(item.id)}
              pot={pot}
              onAdd={add}
              onHover={setOver}
            />
          ))}
        </ul>
        <p className="mt-3 text-sm text-ash">Drag each one into the cauldron, or select it.</p>
      </div>

      <div
        ref={pot}
        className={`relative mx-auto aspect-square w-full max-w-md rounded-full transition-shadow duration-300 ${over ? 'shadow-[0_0_80px_rgb(43_228_127/0.35)]' : ''}`}
      >
        <CauldronArt
          colour={colour}
          level={done ? 1 : added.length / 3}
          className={`absolute inset-0 size-full transition-opacity duration-700 ${slot.ready ? 'opacity-0' : 'opacity-100'}`}
        />
        {slot.load && (
          <div
            aria-hidden
            className={`absolute inset-0 transition-opacity duration-700 [mask-image:radial-gradient(closest-side,black_72%,transparent)] ${slot.ready ? 'opacity-100' : 'opacity-0'}`}
          >
            <SceneBoundary onError={slot.setFailed}>
              <Suspense fallback={null}>
                <CauldronScene
                  added={added}
                  done={done}
                  running={slot.running}
                  calm={reduce}
                  mobile={slot.mobile}
                  onReady={() => slot.setReady(true)}
                  onFailed={slot.setFailed}
                />
              </Suspense>
            </SceneBoundary>
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {message}
        </p>
      </div>

      {/* As tall as the brewed card on desktop, so the row doesn't jump when it appears. */}
      <div className="lg:min-h-[33rem]">
        <AnimatePresence mode="wait" initial={false}>
          {done ? (
            <motion.div
              key="brewed"
              initial={{ opacity: 0, scale: 0.92, filter: 'blur(8px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <BrewedCard focusOnMount={focusCard} />
              <p className="mt-4 font-display text-lg font-bold text-venom">
                From Figma to production — that&apos;s the craft.
              </p>
              <button
                type="button"
                onClick={again}
                className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full px-2 font-semibold text-frost hover:text-bone"
              >
                <RotateCcw className="size-4" aria-hidden />
                Brew again
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="recipe"
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              className="rounded-2xl border border-dashed border-ash/30 p-5"
            >
              <p className="font-display font-bold text-bone">The recipe</p>
              <ol className="mt-3 space-y-2">
                {INGREDIENTS.map((item) => {
                  const ok = added.includes(item.id)
                  return (
                    <li
                      key={item.id}
                      className={`flex items-center gap-2.5 ${ok ? 'text-bone' : 'text-ash'}`}
                    >
                      <span
                        aria-hidden
                        className={`grid size-6 place-items-center rounded-full border ${ok ? 'border-venom bg-moss text-toxic' : 'border-ash/40'}`}
                      >
                        {ok && <Check className="size-3.5" />}
                      </span>
                      {item.name}
                      <span className="sr-only">{ok ? ' (added)' : ' (not yet)'}</span>
                    </li>
                  )
                })}
              </ol>
              <p className="mt-4 text-sm text-ash">
                {brewing ? 'Brewing…' : 'Add all three and a working component will rise from the potion.'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
