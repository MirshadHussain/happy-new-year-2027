import type { CSSProperties } from 'react'

interface Star {
  id: number
  left: number
  top: number
  size: number
  opacity: number
  duration: number
  delay: number
}

/** Deterministic PRNG so the star field is identical on every render. */
function mulberry32(seed: number) {
  let state = seed
  return () => {
    state += 0x6d2b79f5
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const STARS: readonly Star[] = (() => {
  const random = mulberry32(2027)
  return Array.from({ length: 44 }, (_, id) => ({
    id,
    left: Number((random() * 100).toFixed(2)),
    top: Number((random() * 82).toFixed(2)),
    size: Number((0.8 + random() * 1.8).toFixed(2)),
    opacity: Number((0.2 + random() * 0.55).toFixed(2)),
    duration: Number((3.5 + random() * 5.5).toFixed(2)),
    delay: Number((random() * 6).toFixed(2)),
  }))
})()

/**
 * Layered atmospheric backdrop: midnight-navy gradient, slow indigo and
 * champagne aurora glows, a quiet star field, a warm horizon and film grain.
 * Purely decorative and always behind the content.
 */
export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Deep navy foundation */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_125%_95%_at_50%_-12%,#121e49_0%,#0a1027_40%,#05070f_100%)]" />

      {/* Slow aurora light */}
      <div className="aurora aurora-one" />
      <div className="aurora aurora-two" />
      <div className="aurora aurora-three" />

      {/* Quiet star field */}
      <div className="absolute inset-0">
        {STARS.map((star) => (
          <span
            key={star.id}
            className="star"
            style={
              {
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                opacity: star.opacity,
                '--star-duration': `${star.duration}s`,
                '--star-delay': `${star.delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Champagne horizon glow */}
      <div className="absolute inset-x-0 bottom-0 h-[58vh] bg-[radial-gradient(ellipse_75%_100%_at_50%_118%,rgba(214,171,102,0.24)_0%,rgba(214,171,102,0.06)_46%,transparent_72%)]" />

      {/* Vignette for depth and text contrast */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(2,3,9,0.72)_100%)]" />

      {/* Fine film grain */}
      <div className="grain absolute inset-0" />
    </div>
  )
}
