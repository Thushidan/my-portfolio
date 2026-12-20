import type { Ref } from 'react'
import { sections, pad, SECTION_IDS, type SectionId } from '../data/sections'

// The curtain that sweeps across between sections: a wall of ember smoke with
// the next section's name. App animates its clip-path (closed = clipped away).
export default function Wipe({ ref, target }: { ref: Ref<HTMLDivElement>; target: SectionId | null }) {
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-50 overflow-hidden"
      style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
    >
      <div className="absolute inset-0 bg-[linear-gradient(165deg,#ff5a1f_0%,#e23a1c_30%,#8f160d_62%,#160705_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_30%_30%,rgb(255_138_76/0.45),transparent_70%)]" />
      <div className="grain absolute -inset-[20%] animate-grain opacity-25 mix-blend-overlay" />
      {target && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-ink">
          <p className="label">
            {pad(SECTION_IDS.indexOf(target) + 1)} / {pad(SECTION_IDS.length)}
          </p>
          <p className="display text-[clamp(3.5rem,14vw,14rem)]">{sections[target].label}</p>
        </div>
      )}
    </div>
  )
}
