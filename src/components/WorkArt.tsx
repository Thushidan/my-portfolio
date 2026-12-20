import type { WorkKind } from '../data/content'

// Illustrations of each project, drawn in the site's palette (not screenshots).
// Swap for real images from Behance when they are ready.

const INK = '#0e0908'
const CHAR = '#1a110e'
const LINE = '#3a2a24'
const EMBER = '#ff5a1f'
const GLOW = '#ff8a4c'
const BONE = '#f3ece7'
const SMOKE = '#a99c95'

function Kaya() {
  const bars = [46, 70, 38, 88, 62, 96, 74]
  return (
    <>
      <rect width="400" height="300" fill={INK} />
      <rect width="56" height="300" fill={CHAR} />
      <rect x="16" y="18" width="24" height="24" rx="6" fill={EMBER} />
      {[70, 100, 130, 160].map((y) => (
        <rect key={y} x="20" y={y} width="16" height="16" rx="4" fill={LINE} />
      ))}
      <rect x="76" y="20" width="120" height="12" rx="6" fill={BONE} opacity="0.9" />
      <rect x="320" y="16" width="60" height="22" rx="11" fill={EMBER} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${76 + i * 104} 52)`}>
          <rect width="94" height="58" rx="10" fill={CHAR} stroke={LINE} />
          <rect x="12" y="14" width="40" height="6" rx="3" fill={SMOKE} opacity="0.7" />
          <rect x="12" y="30" width={30 + i * 12} height="14" rx="4" fill={i === 1 ? EMBER : BONE} />
        </g>
      ))}
      <rect x="76" y="124" width="198" height="156" rx="10" fill={CHAR} stroke={LINE} />
      {bars.map((h, i) => (
        <rect
          key={i}
          x={92 + i * 25}
          y={262 - h}
          width="14"
          height={h}
          rx="3"
          fill={i === 5 ? EMBER : LINE}
        />
      ))}
      <polyline
        points="92,200 117,180 142,192 167,150 192,166 217,128 242,140"
        fill="none"
        stroke={GLOW}
        strokeWidth="2.5"
      />
      <rect x="284" y="124" width="96" height="156" rx="10" fill={CHAR} stroke={LINE} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(296 ${140 + i * 27})`}>
          <circle cx="7" cy="7" r="7" fill={i === 0 ? EMBER : LINE} />
          <rect x="20" y="3" width="52" height="8" rx="4" fill={SMOKE} opacity="0.6" />
        </g>
      ))}
    </>
  )
}

function Rental() {
  return (
    <>
      <rect width="400" height="300" fill={INK} />
      <rect x="20" y="18" width="80" height="12" rx="6" fill={BONE} />
      <rect x="300" y="14" width="80" height="22" rx="11" fill="none" stroke={EMBER} />
      <rect x="20" y="50" width="230" height="160" rx="14" fill={CHAR} stroke={LINE} />
      {/* The car */}
      <path
        d="M52 164c0-10 6-16 16-18l26-6 22-22c6-6 12-8 20-8h46c8 0 14 3 19 8l20 22 20 4c10 2 16 9 16 19v9H52z"
        fill={EMBER}
      />
      <path d="M118 120h38v22h-58zM164 120h18c4 0 8 2 11 5l15 17h-44z" fill={INK} opacity="0.75" />
      {[92, 196].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="176" r="18" fill={INK} />
          <circle cx={cx} cy="176" r="8" fill={SMOKE} />
        </g>
      ))}
      <rect x="40" y="66" width="70" height="10" rx="5" fill={BONE} />
      <rect x="40" y="82" width="44" height="8" rx="4" fill={SMOKE} opacity="0.6" />
      {/* Dates: the chosen range glows */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const picked = i >= 2 && i <= 4
        return (
          <g key={i} transform={`translate(${20 + i * 33} 226)`}>
            <rect
              width="28"
              height="40"
              rx="8"
              fill={picked ? EMBER : CHAR}
              stroke={picked ? 'none' : LINE}
            />
            <rect x="9" y="9" width="10" height="4" rx="2" fill={picked ? INK : SMOKE} opacity="0.7" />
            <circle cx="14" cy="26" r="5" fill={picked ? INK : BONE} opacity={picked ? 0.85 : 0.9} />
          </g>
        )
      })}
      {/* Summary */}
      <rect x="266" y="50" width="114" height="216" rx="14" fill={CHAR} stroke={LINE} />
      {[70, 92, 114, 136].map((y, i) => (
        <g key={y}>
          <rect x="282" y={y} width="44" height="8" rx="4" fill={SMOKE} opacity="0.6" />
          <rect x={344 - i * 4} y={y} width={20 + i * 4} height="8" rx="4" fill={BONE} />
        </g>
      ))}
      <rect x="282" y="168" width="82" height="1" fill={LINE} />
      <rect x="282" y="184" width="50" height="14" rx="4" fill={BONE} />
      <rect x="282" y="226" width="82" height="26" rx="13" fill={EMBER} />
    </>
  )
}

function Charity() {
  const swatches = [EMBER, '#e23a1c', GLOW, BONE, SMOKE]
  return (
    <>
      <rect width="400" height="300" fill={INK} />
      <text x="20" y="34" fill={SMOKE} fontSize="11" fontFamily="sans-serif" letterSpacing="2">
        TOKENS
      </text>
      {swatches.map((colour, i) => (
        <g key={colour} transform={`translate(${20 + i * 52} 48)`}>
          <rect width="44" height="44" rx="10" fill={colour} />
          <rect y="52" width="34" height="6" rx="3" fill={SMOKE} opacity="0.6" />
        </g>
      ))}
      <text x="20" y="152" fill={BONE} fontSize="58" fontWeight="800" fontFamily="sans-serif">
        Aa
      </text>
      <text x="108" y="152" fill={BONE} fontSize="38" fontWeight="700" fontFamily="sans-serif">
        Aa
      </text>
      <text x="168" y="152" fill={BONE} fontSize="24" fontWeight="600" fontFamily="sans-serif">
        Aa
      </text>
      <text x="210" y="152" fill={SMOKE} fontSize="15" fontFamily="sans-serif">
        Aa
      </text>
      <rect x="20" y="180" width="104" height="34" rx="17" fill={EMBER} />
      <rect x="44" y="194" width="56" height="7" rx="3.5" fill={INK} />
      <rect x="134" y="180" width="104" height="34" rx="17" fill="none" stroke={BONE} />
      <rect x="158" y="194" width="56" height="7" rx="3.5" fill={BONE} />
      <rect x="20" y="232" width="48" height="26" rx="13" fill={EMBER} />
      <circle cx="55" cy="245" r="9" fill={INK} />
      <rect x="84" y="236" width="154" height="18" rx="9" fill={CHAR} stroke={LINE} />
      <rect x="276" y="40" width="104" height="226" rx="14" fill={CHAR} stroke={LINE} />
      <rect x="276" y="40" width="104" height="96" rx="14" fill={GLOW} opacity="0.85" />
      <path d="M296 112l20-26 16 18 10-10 18 18z" fill={INK} opacity="0.35" />
      <rect x="290" y="150" width="60" height="9" rx="4.5" fill={BONE} />
      <rect x="290" y="168" width="76" height="6" rx="3" fill={SMOKE} opacity="0.6" />
      <rect x="290" y="180" width="64" height="6" rx="3" fill={SMOKE} opacity="0.6" />
      <rect x="290" y="226" width="76" height="26" rx="13" fill={EMBER} />
    </>
  )
}

function Store() {
  const frames = [
    { x: 20, y: 30, accent: GLOW },
    { x: 80, y: 62, accent: BONE },
    { x: 140, y: 94, accent: EMBER },
  ]
  return (
    <>
      <rect width="400" height="300" fill={INK} />
      {frames.map((frame, f) => (
        <g key={f} transform={`translate(${frame.x} ${frame.y})`} opacity={f === 2 ? 1 : 0.55 + f * 0.15}>
          <rect width="240" height="180" rx="12" fill={CHAR} stroke={LINE} />
          <rect width="240" height="26" rx="12" fill={INK} />
          {[12, 24, 36].map((cx) => (
            <circle key={cx} cx={cx} cy="13" r="3.5" fill={LINE} />
          ))}
          <rect x="14" y="38" width="60" height="10" rx="5" fill={frame.accent} />
          <rect x="196" y="36" width="30" height="14" rx="7" fill={frame.accent} />
          {[0, 1, 2].map((col) =>
            [0, 1].map((row) => (
              <g key={`${col}-${row}`} transform={`translate(${14 + col * 74} ${62 + row * 56})`}>
                <rect width="64" height="34" rx="6" fill={INK} />
                <rect y="40" width="40" height="5" rx="2.5" fill={SMOKE} opacity="0.6" />
                <rect x="48" y="38" width="16" height="9" rx="4.5" fill={frame.accent} />
              </g>
            )),
          )}
        </g>
      ))}
    </>
  )
}

const ART = { kaya: Kaya, rental: Rental, charity: Charity, store: Store }

export default function WorkArt({ kind, className }: { kind: WorkKind; className?: string }) {
  const Art = ART[kind]
  return (
    <svg viewBox="0 0 400 300" className={className} aria-hidden preserveAspectRatio="xMidYMid slice">
      <Art />
    </svg>
  )
}
