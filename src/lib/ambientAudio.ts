/**
 * Opt-in ambient soundscape built entirely with the Web Audio API.
 *
 * - Nothing is created until the visitor explicitly turns sound on.
 * - No audio files are downloaded: a soft chord pad and occasional chimes
 *   are synthesised locally, so there is zero network cost and no licensing.
 * - Every browser API is feature-detected; when unavailable the engine
 *   returns null and the UI hides the toggle.
 */

export interface AmbientEngine {
  start: () => Promise<void>
  stop: () => void
  dispose: () => void
  chime: () => void
}

type AudioContextCtor = typeof AudioContext

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as typeof window & { webkitAudioContext?: AudioContextCtor }
  return window.AudioContext ?? w.webkitAudioContext ?? null
}

export function isAmbientAudioSupported(): boolean {
  return getAudioContextCtor() !== null
}

/** Warm, resolved chord: C3 – G3 – D4 – E4 – C5 (Cadd9). */
const PAD_VOICES: ReadonlyArray<{ frequency: number; gain: number; type: OscillatorType }> = [
  { frequency: 130.81, gain: 0.2, type: 'sine' },
  { frequency: 196.0, gain: 0.12, type: 'sine' },
  { frequency: 293.66, gain: 0.07, type: 'triangle' },
  { frequency: 329.63, gain: 0.055, type: 'triangle' },
  { frequency: 523.25, gain: 0.03, type: 'sine' },
]

/** Gentle bell notes for the sparse chime layer (C major pentatonic). */
const CHIME_NOTES: readonly number[] = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]

const MASTER_LEVEL = 0.16
const CHIME_LEVEL = 0.22

export function createAmbientEngine(): AmbientEngine | null {
  const Ctor = getAudioContextCtor()
  if (!Ctor) return null
  const AudioCtor: AudioContextCtor = Ctor

  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let padGain: GainNode | null = null
  let chimeBus: GainNode | null = null
  let chimeTimer: ReturnType<typeof setTimeout> | null = null
  let suspendTimer: ReturnType<typeof setTimeout> | null = null
  let running = false
  let disposed = false
  let chimeStep = 0

  function buildGraph(context: AudioContext) {
    const masterGain = context.createGain()
    masterGain.gain.value = 0

    // Soft low-pass keeps the pad warm rather than buzzy.
    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 760
    filter.Q.value = 0.6

    // Slow filter movement gives the pad a living, breathing feel.
    const filterLfo = context.createOscillator()
    const filterLfoGain = context.createGain()
    filterLfo.frequency.value = 0.045
    filterLfoGain.gain.value = 220
    filterLfo.connect(filterLfoGain).connect(filter.frequency)

    // Subtle stereo echo for depth.
    const delay = context.createDelay(1)
    delay.delayTime.value = 0.46
    const feedback = context.createGain()
    feedback.gain.value = 0.32
    const wet = context.createGain()
    wet.gain.value = 0.28

    const voices = context.createGain()
    voices.gain.value = 1

    for (const voice of PAD_VOICES) {
      const osc = context.createOscillator()
      osc.type = voice.type
      osc.frequency.value = voice.frequency
      osc.detune.value = (Math.random() - 0.5) * 6

      const gain = context.createGain()
      gain.gain.value = voice.gain

      // Each voice breathes independently so the chord never feels static.
      const lfo = context.createOscillator()
      const lfoGain = context.createGain()
      lfo.frequency.value = 0.05 + Math.random() * 0.05
      lfoGain.gain.value = voice.gain * 0.35
      lfo.connect(lfoGain).connect(gain.gain)

      osc.connect(gain).connect(voices)
      osc.start()
      lfo.start()
    }

    voices.connect(filter)
    filter.connect(masterGain)
    filter.connect(delay)
    delay.connect(feedback)
    feedback.connect(delay)
    delay.connect(wet)
    wet.connect(masterGain)

    masterGain.connect(context.destination)

    filterLfo.start()

    master = masterGain
    padGain = voices
    chimeBus = wet
  }

  function scheduleChime() {
    if (chimeTimer) clearTimeout(chimeTimer)
    chimeTimer = setTimeout(() => {
      chimeTimer = null
      if (!running) return
      chime()
      scheduleChime()
    }, 4200 + Math.random() * 3600)
  }

  function chime() {
    if (!ctx || !master || !chimeBus || !running) return
    if (ctx.state !== 'running') return

    // Walk gently up and down the pentatonic scale instead of jumping randomly.
    chimeStep += Math.random() > 0.4 ? 1 : -1
    if (chimeStep < 0) chimeStep = 1
    if (chimeStep >= CHIME_NOTES.length) chimeStep = CHIME_NOTES.length - 2
    const frequency = CHIME_NOTES[chimeStep]

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = frequency

    const overtone = ctx.createOscillator()
    overtone.type = 'sine'
    overtone.frequency.value = frequency * 2.004

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(CHIME_LEVEL, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6)

    const overtoneGain = ctx.createGain()
    overtoneGain.gain.value = 0.22

    osc.connect(gain)
    overtone.connect(overtoneGain).connect(gain)
    // Dry bell plus a softer echo, both routed through the master fader so
    // turning sound off or switching tabs always silences everything.
    gain.connect(master)
    const echoSend = ctx.createGain()
    echoSend.gain.value = 0.45
    gain.connect(echoSend).connect(chimeBus)

    osc.start(now)
    overtone.start(now)
    osc.stop(now + 2.7)
    overtone.stop(now + 2.7)
  }

  async function start() {
    if (disposed) return
    if (suspendTimer) {
      clearTimeout(suspendTimer)
      suspendTimer = null
    }
    if (!ctx) {
      ctx = new AudioCtor()
      buildGraph(ctx)
    }
    if (ctx.state === 'suspended') {
      await ctx.resume()
    }
    running = true
    if (master && padGain && ctx) {
      const now = ctx.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setTargetAtTime(MASTER_LEVEL, now, 0.6)
      padGain.gain.setTargetAtTime(1, now, 0.4)
    }
    scheduleChime()
  }

  function stop() {
    running = false
    if (chimeTimer) {
      clearTimeout(chimeTimer)
      chimeTimer = null
    }
    if (!ctx || !master) return
    const now = ctx.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setTargetAtTime(0, now, 0.25)
    const context = ctx
    suspendTimer = setTimeout(() => {
      suspendTimer = null
      if (!running && context.state === 'running') {
        void context.suspend().catch(() => undefined)
      }
    }, 700)
  }

  function dispose() {
    disposed = true
    running = false
    if (chimeTimer) clearTimeout(chimeTimer)
    if (suspendTimer) clearTimeout(suspendTimer)
    chimeTimer = null
    suspendTimer = null
    if (ctx) {
      void ctx.close().catch(() => undefined)
      ctx = null
    }
    master = null
    padGain = null
    chimeBus = null
  }

  return { start, stop, dispose, chime }
}
