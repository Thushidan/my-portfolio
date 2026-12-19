// The cauldron drawn flat: shown until the 3D one is ready, and instead of it
// where 3D can't run. The potion takes the brew's colour.
export default function CauldronArt({
  colour,
  level,
  className = '',
}: {
  colour: string
  level: number
  className?: string
}) {
  return (
    <svg viewBox="0 0 240 240" aria-hidden className={className}>
      <defs>
        <radialGradient id="cauldron-art-glow">
          <stop offset="0%" stopColor={colour} stopOpacity={0.35 + level * 0.4} />
          <stop offset="100%" stopColor={colour} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cauldron-art-fire">
          <stop offset="0%" stopColor="#2BE47F" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#2BE47F" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="214" rx="104" ry="14" fill="#0F3D2B" opacity="0.6" />
      <circle cx="120" cy="196" r="54" fill="url(#cauldron-art-fire)" className="animate-rune-pulse" />
      <path d="M104 208c4-18 10-26 16-40 6 14 12 22 16 40z" fill="#2BE47F" opacity="0.85" />
      <path d="M113 208c3-10 5-14 7-22 3 8 5 12 7 22z" fill="#d9ffe9" />
      <g fill="#1d2925" stroke="#22302a" strokeWidth="1.5">
        {[56, 80, 104, 136, 160, 184].map((x) => (
          <ellipse key={x} cx={x} cy={210} rx="12" ry="7" />
        ))}
      </g>
      <path d="M58 104c0 46 26 80 62 80s62-34 62-80z" fill="#1c2622" stroke="#2d3a35" strokeWidth="2" />
      <path d="M70 182l-8 18M170 182l8 18" stroke="#1c2622" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="120" cy="104" rx="66" ry="14" fill="#2d3a35" />
      <ellipse cx="120" cy="104" rx="58" ry="10" fill={colour} className="transition-[fill] duration-700" />
      <circle cx="120" cy="84" r="70" fill="url(#cauldron-art-glow)" />
      <g fill="#c9ffe2" opacity="0.7">
        <circle cx="98" cy="102" r="3" className="animate-rune-pulse" />
        <circle cx="132" cy="105" r="2.2" />
        <circle cx="146" cy="101" r="3.4" className="animate-rune-pulse" />
      </g>
    </svg>
  )
}
