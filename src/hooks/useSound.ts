import { useMemo } from 'react'
import { useGameStore } from '../store/useGameStore'

// Small synthesised sound effects (no audio files to download). They only play
// when the visitor has switched sound on. Phase 7 can swap these for Howler.

let context: AudioContext | null = null
function audio() {
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume()
    return context
  } catch {
    return null
  }
}

// A rising pentatonic scale: one note per rune as the portal charges.
const NOTES = [0, 2, 4, 7, 9, 12, 14, 16]

function chime(step: number) {
  const ctx = audio()
  if (!ctx) return
  const now = ctx.currentTime
  const frequency = 392 * 2 ** (NOTES[step % NOTES.length] / 12)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(0.12, now + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1)
  gain.connect(ctx.destination)
  for (const [type, multiple] of [
    ['sine', 1],
    ['triangle', 2],
  ] as const) {
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.value = frequency * multiple
    osc.connect(gain)
    osc.start(now)
    osc.stop(now + 1.2)
  }
}

// A breathy rush of air as the portal opens.
function whoosh() {
  const ctx = audio()
  if (!ctx) return
  const now = ctx.currentTime
  const length = Math.floor(ctx.sampleRate * 1.4)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 1.2
  filter.frequency.setValueAtTime(300, now)
  filter.frequency.exponentialRampToValueAtTime(2400, now + 1.1)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(0.2, now + 0.5)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35)
  source.connect(filter).connect(gain).connect(ctx.destination)
  source.start(now)
}

export function useSound() {
  const soundOn = useGameStore((state) => state.soundOn)
  return useMemo(
    () => ({
      chime: (step: number) => soundOn && chime(step),
      whoosh: () => soundOn && whoosh(),
    }),
    [soundOn],
  )
}
