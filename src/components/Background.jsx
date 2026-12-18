// Fixed backdrop behind the whole page: a faint dot grid and soft emerald light.
export default function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 dot-grid [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]" />
      <div className="absolute -top-56 left-1/2 h-[620px] w-[min(1000px,140vw)] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[130px]" />
      <div className="absolute -right-40 bottom-[-10%] h-[420px] w-[520px] rounded-full bg-emerald-400/[0.06] blur-[130px]" />
    </div>
  )
}
