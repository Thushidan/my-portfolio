// Shared night-sky backdrop behind every realm: navy sky, faint stars, green fog.
// Realms with their own scenes draw on top of it.

// Deterministic "random" star positions so the sky is the same on every visit.
const STARS = Array.from({ length: 70 }, (_, i) => {
  const x = (i * 73.13) % 100
  const y = (i * 37.71) % 62
  const size = i % 7 === 0 ? 2 : 1
  const colour = i % 5 === 0 ? '158 216 255' : '220 232 225'
  return `radial-gradient(${size}px ${size}px at ${x.toFixed(2)}% ${y.toFixed(2)}%, rgb(${colour} / ${i % 3 === 0 ? 0.9 : 0.45}), transparent)`
}).join(',')

export default function RealmBackdrop() {
  return (
    <div aria-hidden data-hud className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,var(--color-abyss),var(--color-void)_70%)]" />
      <div className="absolute inset-0 animate-rune-pulse" style={{ backgroundImage: STARS }} />
      <div className="fog absolute inset-x-0 bottom-0 h-1/2 animate-fog opacity-80" />
    </div>
  )
}
