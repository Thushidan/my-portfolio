// The camp drawn flat: Lumen by the fire. Shown where the 3D world can't run
// (no hardware WebGL, or JavaScript off), in the space Lumen would stand in.
export default function CampArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="40 80 300 200" className={className} aria-hidden>
      <defs>
        <radialGradient id="camp-fire-glow">
          <stop offset="0%" stopColor="#2BE47F" stopOpacity="0.42" />
          <stop offset="60%" stopColor="#3BA4FF" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#3BA4FF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="camp-lantern-glow">
          <stop offset="0%" stopColor="#8dffc4" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#2BE47F" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="190" cy="266" rx="150" ry="16" fill="#0F3D2B" opacity="0.55" />
      <circle cx="120" cy="222" r="96" fill="url(#camp-fire-glow)" className="animate-rune-pulse" />

      {/* Fire: logs, flames, a ring of stones */}
      <rect x="82" y="246" width="80" height="11" rx="5.5" fill="#21170f" transform="rotate(-14 122 252)" />
      <rect x="82" y="246" width="80" height="11" rx="5.5" fill="#2a1d12" transform="rotate(14 122 252)" />
      <path
        d="M120 160c12 30 32 45 26 72-4 20-48 20-52 0-4-20 18-36 26-72z"
        fill="#2BE47F"
        opacity="0.85"
        className="animate-rune-pulse"
      />
      <path d="M104 200c4 14 8 22 4 36-8 2-12-8-10-16 2-8 6-12 6-20z" fill="#3BA4FF" opacity="0.6" />
      <path d="M122 190c8 18 18 28 14 46-4 14-28 14-31 0-2-14 11-24 17-46z" fill="#8dffc4" opacity="0.9" />
      <g fill="#16201c" stroke="#22302a" strokeWidth="1.5">
        <ellipse cx="84" cy="261" rx="11" ry="7" />
        <ellipse cx="103" cy="264" rx="10" ry="7" />
        <ellipse cx="124" cy="265" rx="11" ry="7" />
        <ellipse cx="144" cy="264" rx="10" ry="7" />
        <ellipse cx="161" cy="260" rx="10" ry="7" />
      </g>
      <g fill="#9ED8FF">
        <circle cx="112" cy="140" r="1.6" opacity="0.8" />
        <circle cx="131" cy="122" r="1.3" opacity="0.6" />
        <circle cx="122" cy="100" r="1" opacity="0.45" />
      </g>

      {/* Lumen: hooded robe, frost eyes, staff with a lantern */}
      <ellipse cx="262" cy="264" rx="46" ry="7" fill="#000" opacity="0.45" />
      <path
        d="M298 264V112c0-14 16-16 16-4"
        stroke="#2a1f15"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M262 150c-14 0-22 10-24 26l-16 86h80l-16-86c-2-16-10-26-24-26z"
        fill="#0d1f17"
        stroke="#1f5c3f"
        strokeWidth="1.5"
      />
      <path d="M240 205q22 6 44 0" stroke="#1f5c3f" strokeWidth="3" fill="none" />
      <circle cx="262" cy="208" r="3" fill="#2BE47F" />
      <path d="M282 172q10 8 14 16" stroke="#0d1f17" strokeWidth="9" strokeLinecap="round" fill="none" />
      <circle cx="297" cy="188" r="4.5" fill="#0f241b" />
      <path
        d="M262 108c-18 0-28 16-26 34 1 14 10 24 26 24s25-10 26-24c2-18-8-34-26-34z"
        fill="#0f241b"
        stroke="#1f5c3f"
        strokeWidth="1.5"
      />
      <ellipse cx="262" cy="142" rx="15" ry="17" fill="#020504" />
      <g fill="#9ED8FF" className="drop-shadow-[0_0_4px_#9ED8FF]">
        <ellipse cx="256" cy="142" rx="3.2" ry="2.2" />
        <ellipse cx="268" cy="142" rx="3.2" ry="2.2" />
      </g>
      <circle cx="314" cy="124" r="18" fill="url(#camp-lantern-glow)" className="animate-rune-pulse" />
      <path d="M314 108v8" stroke="#2a1f15" strokeWidth="1.5" />
      <rect x="308" y="116" width="12" height="16" rx="2" fill="#0e1a15" stroke="#2BE47F" strokeWidth="1.2" />
      <circle cx="314" cy="124" r="3.5" fill="#8dffc4" />
    </svg>
  )
}
