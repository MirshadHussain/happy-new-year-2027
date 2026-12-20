/**
 * Lightweight Canvas 2D fireworks engine.
 *
 * Design goals:
 * - Beautiful but restrained: champagne gold, ivory and occasional ice/rose accents.
 * - Performance conscious: capped device-pixel ratio, particle budgets that
 *   scale with viewport size, a single requestAnimationFrame loop, and a full
 *   pause when the tab is hidden.
 * - Zero dependencies.
 */

export type FireworkMode = 'ambient' | 'calm' | 'finale'

export interface FireworkEngineOptions {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  mode: FireworkMode
}

export interface FireworkEngine {
  setMode: (mode: FireworkMode) => void
  launchAt: (clientX: number, clientY: number) => void
  pause: () => void
  resume: () => void
  destroy: () => void
}

type BurstKind = 'peony' | 'ring' | 'willow' | 'glitter'

interface Spark {
  x: number
  y: number
  px: number
  py: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
  gravity: number
  drag: number
  glitter: boolean
  flicker: number
}

interface Rocket {
  x: number
  y: number
  px: number
  py: number
  vx: number
  vy: number
  t: number
  duration: number
  kind: BurstKind
  palette: readonly string[]
  trail: number
}

interface Flash {
  x: number
  y: number
  life: number
  maxLife: number
  radius: number
  color: string
}

interface Dust {
  baseX: number
  x: number
  y: number
  r: number
  vy: number
  sway: number
  phase: number
  speed: number
  alpha: number
  color: string
}

interface LaunchSpec {
  targetX: number
  targetY: number
  kind: BurstKind
  palette?: readonly string[]
  duration?: number
}

const TAU = Math.PI * 2
const ROCKET_GRAVITY = 90
const MAX_DPR = 2

const GOLD = ['#FFF6E0', '#FFE3A6', '#F5C97A', '#D9A557'] as const
const IVORY = ['#FFFFFF', '#FFF8EA', '#F3E6CC'] as const
const ICE = ['#E6F0FF', '#A9C2FF', '#86A2F5'] as const
const ROSE = ['#FFE6EA', '#F9BECA', '#EC9FB0'] as const

/** Gold-forward palette pool; ice and rose appear as rare accents. */
const PALETTES: ReadonlyArray<readonly string[]> = [GOLD, GOLD, GOLD, IVORY, IVORY, ICE, ICE, ROSE]
const TRAIL_COLORS = ['#FFE9BE', '#F5D79E', '#FFF7E8', '#FFFFFF'] as const
const DUST_COLORS = ['#F6E3BC', '#FFF8EA', '#E7C98B', '#C9D7FF'] as const

const rand = (min: number, max: number) => min + Math.random() * (max - min)
const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)] as T
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function rgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`
}

function pickBurstKind(): BurstKind {
  const roll = Math.random()
  if (roll < 0.38) return 'peony'
  if (roll < 0.58) return 'ring'
  if (roll < 0.82) return 'willow'
  return 'glitter'
}

export function createFireworkEngine({ canvas, ctx, mode: initialMode }: FireworkEngineOptions): FireworkEngine {
  let mode: FireworkMode = initialMode
  let w = 0
  let h = 0
  let quality = 1
  let burstScale = 1
  let maxSparks = 900

  let sparks: Spark[] = []
  let rockets: Rocket[] = []
  let flashes: Flash[] = []
  let dust: Dust[] = []

  let time = 0
  let lastFrame = 0
  let rafId: number | null = null
  let paused = false
  let destroyed = false
  let burstTimer = 0
  let finaleIndex = 0

  function createDust() {
    const count = Math.round((w < 640 ? 20 : 42) * (w > 1300 ? 1.3 : 1))
    dust = Array.from({ length: count }, () => {
      const baseX = rand(0, w)
      return {
        baseX,
        x: baseX,
        y: rand(0, h),
        r: rand(0.6, 1.9),
        vy: -rand(3, 11),
        sway: rand(6, 22),
        phase: rand(0, TAU),
        speed: rand(0.25, 0.8),
        alpha: rand(0.16, 0.5),
        color: pick(DUST_COLORS),
      }
    })
  }

  function resize() {
    const nextW = Math.max(1, window.innerWidth)
    const nextH = Math.max(1, window.innerHeight)
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    w = nextW
    h = nextH
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    quality = w < 480 ? 0.62 : w < 900 ? 0.82 : 1
    burstScale = clamp(Math.min(w, h) / 720, 0.72, 1.25)
    maxSparks = Math.round(1500 * quality)
    createDust()
  }

  function addSpark(spark: Spark) {
    if (sparks.length >= maxSparks) return
    sparks.push(spark)
  }

  function launchRocket(spec: LaunchSpec) {
    const startX = clamp(spec.targetX + rand(-0.1 * w, 0.1 * w), 0.06 * w, 0.94 * w)
    const startY = h + 10
    const duration = spec.duration ?? rand(0.92, 1.22)
    const vx = (spec.targetX - startX) / duration
    const vy = (spec.targetY - startY) / duration - 0.5 * ROCKET_GRAVITY * duration
    const palette = spec.palette ?? (spec.kind === 'willow' ? GOLD : pick(PALETTES))

    rockets.push({
      x: startX,
      y: startY,
      px: startX,
      py: startY,
      vx,
      vy,
      t: 0,
      duration,
      kind: spec.kind,
      palette,
      trail: 0,
    })
  }

  function explode(rocket: Rocket) {
    const { x, y, kind, palette } = rocket
    const q = quality

    flashes.push({
      x,
      y,
      life: 0.4,
      maxLife: 0.4,
      radius: (kind === 'willow' ? 175 : 130) * burstScale,
      color: palette[0] as string,
    })

    if (kind === 'peony') {
      const count = Math.round(rand(84, 110) * q)
      for (let i = 0; i < count; i++) {
        const angle = rand(0, TAU)
        const speed = rand(0.3, 1) * rand(180, 300) * burstScale
        addSpark({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: rand(1.0, 1.8),
          maxLife: 1.8,
          size: rand(1.4, 2.6),
          color: i % 3 === 0 ? (palette[i % palette.length] as string) : pick(palette),
          gravity: 66,
          drag: 0.964,
          glitter: false,
          flicker: 0,
        })
      }
      return
    }

    if (kind === 'ring') {
      const count = Math.round(rand(54, 70) * q)
      const baseSpeed = rand(165, 220) * burstScale
      const tilt = rand(-0.55, 0.55)
      const cosTilt = Math.cos(tilt)
      const sinTilt = Math.sin(tilt)
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * TAU
        const speed = baseSpeed * rand(0.94, 1.06)
        const vx0 = Math.cos(angle) * speed
        const vy0 = Math.sin(angle) * speed * 0.92
        addSpark({
          x,
          y,
          px: x,
          py: y,
          vx: vx0 * cosTilt - vy0 * sinTilt,
          vy: vx0 * sinTilt + vy0 * cosTilt,
          life: rand(1.1, 1.7),
          maxLife: 1.7,
          size: rand(1.5, 2.6),
          color: pick(palette),
          gravity: 52,
          drag: 0.97,
          glitter: false,
          flicker: 0,
        })
      }
      // A soft inner cluster gives the ring a jewelled centre.
      const inner = Math.round(count * 0.4)
      for (let i = 0; i < inner; i++) {
        const angle = rand(0, TAU)
        const speed = baseSpeed * rand(0.2, 0.42)
        addSpark({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: rand(0.8, 1.2),
          maxLife: 1.2,
          size: rand(1.1, 1.9),
          color: pick(IVORY),
          gravity: 46,
          drag: 0.97,
          glitter: false,
          flicker: 0,
        })
      }
      return
    }

    if (kind === 'willow') {
      const count = Math.round(rand(72, 92) * q)
      for (let i = 0; i < count; i++) {
        const angle = rand(0, TAU)
        const speed = rand(70, 215) * burstScale
        addSpark({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 14,
          life: rand(2.0, 3.2),
          maxLife: 3.2,
          size: rand(1.3, 2.4),
          color: pick(palette),
          gravity: 44,
          drag: 0.987,
          glitter: false,
          flicker: 0,
        })
      }
      return
    }

    // glitter — bright crackling sparks that twinkle as they fall
    const count = Math.round(rand(64, 84) * q)
    for (let i = 0; i < count; i++) {
      const angle = rand(0, TAU)
      const speed = rand(35, 180) * burstScale
      addSpark({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: rand(0.7, 1.35),
        maxLife: 1.35,
        size: rand(1.3, 2.5),
        color: pick(palette),
        gravity: 34,
        drag: 0.955,
        glitter: true,
        flicker: rand(0, TAU),
      })
    }
  }

  function spawnShowBurst() {
    if (mode === 'ambient') {
      launchRocket({
        targetX: rand(0.2 * w, 0.8 * w),
        targetY: rand(0.18 * h, 0.44 * h),
        kind: pick<BurstKind>(['peony', 'peony', 'ring', 'willow', 'glitter']),
      })
      if (Math.random() < 0.22) {
        launchRocket({
          targetX: rand(0.15 * w, 0.85 * w),
          targetY: rand(0.2 * h, 0.4 * h),
          kind: pick<BurstKind>(['peony', 'ring', 'glitter']),
          duration: rand(1.05, 1.3),
        })
      }
      return
    }

    if (mode !== 'finale') return

    finaleIndex += 1
    if (finaleIndex === 1) {
      // Opening salvo: a big gold willow in the centre, flanked by two blooms
      // and a high crackle — an unmistakable "the show has begun" moment.
      launchRocket({ targetX: 0.5 * w, targetY: 0.3 * h, kind: 'willow', palette: GOLD, duration: 1.12 })
      launchRocket({ targetX: 0.22 * w, targetY: 0.36 * h, kind: 'peony', duration: 0.95 })
      launchRocket({ targetX: 0.78 * w, targetY: 0.34 * h, kind: 'ring', duration: 1.02 })
      launchRocket({ targetX: 0.64 * w, targetY: 0.2 * h, kind: 'glitter', duration: 1.2 })
      return
    }

    const kind = pickBurstKind()
    launchRocket({
      targetX: rand(0.12 * w, 0.88 * w),
      targetY: rand(0.14 * h, 0.44 * h),
      kind,
    })
    if (Math.random() < 0.42) {
      launchRocket({
        targetX: rand(0.1 * w, 0.9 * w),
        targetY: rand(0.16 * h, 0.42 * h),
        kind: pickBurstKind(),
        duration: rand(1.0, 1.3),
      })
    }
  }

  function nextBurstDelay(): number {
    if (mode === 'finale') return rand(0.55, 1.05)
    if (mode === 'ambient') return rand(2.0, 3.3)
    return Number.POSITIVE_INFINITY
  }

  function update(dt: number) {
    time += dt

    // Dust drift
    for (const d of dust) {
      d.y += d.vy * dt
      d.x = d.baseX + Math.sin(time * d.speed + d.phase) * d.sway
      if (d.y < -12) {
        d.y = h + 12
        d.baseX = rand(0, w)
      }
    }

    // Scheduled bursts
    if (mode !== 'calm') {
      burstTimer -= dt
      if (burstTimer <= 0) {
        spawnShowBurst()
        burstTimer = nextBurstDelay()
      }
    }

    // Rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i] as Rocket
      r.px = r.x
      r.py = r.y
      r.t += dt
      r.vy += ROCKET_GRAVITY * dt
      r.x += r.vx * dt
      r.y += r.vy * dt

      r.trail -= dt
      if (r.trail <= 0) {
        r.trail = 0.018
        addSpark({
          x: r.x + rand(-1.5, 1.5),
          y: r.y + rand(0, 3),
          px: r.x,
          py: r.y,
          vx: rand(-16, 16),
          vy: rand(10, 38),
          life: rand(0.3, 0.6),
          maxLife: 0.6,
          size: rand(0.8, 1.6),
          color: pick(TRAIL_COLORS),
          gravity: 20,
          drag: 0.94,
          glitter: false,
          flicker: 0,
        })
      }

      if (r.t >= r.duration) {
        explode(r)
        rockets.splice(i, 1)
      }
    }

    // Sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i] as Spark
      s.px = s.x
      s.py = s.y
      const drag = Math.pow(s.drag, dt * 60)
      s.vx *= drag
      s.vy = s.vy * drag + s.gravity * dt
      s.x += s.vx * dt
      s.y += s.vy * dt
      s.life -= dt
      if (s.life <= 0 || s.y > h + 40) {
        sparks.splice(i, 1)
      }
    }

    // Flashes
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i] as Flash
      f.life -= dt
      if (f.life <= 0) flashes.splice(i, 1)
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'lighter'

    // Drifting gold dust
    for (const d of dust) {
      const twinkle = 0.65 + 0.35 * Math.sin(time * d.speed * 1.7 + d.phase)
      ctx.globalAlpha = d.alpha * twinkle
      ctx.fillStyle = d.color
      ctx.beginPath()
      ctx.arc(d.x, d.y, d.r, 0, TAU)
      ctx.fill()
    }

    // Soft burst flashes
    for (const f of flashes) {
      const lifeRatio = f.life / f.maxLife
      const radius = f.radius * (1.25 - lifeRatio * 0.35)
      const gradient = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, radius)
      gradient.addColorStop(0, rgba(f.color, 0.62 * lifeRatio * lifeRatio))
      gradient.addColorStop(0.38, rgba(f.color, 0.22 * lifeRatio * lifeRatio))
      gradient.addColorStop(1, rgba(f.color, 0))
      ctx.globalAlpha = 1
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(f.x, f.y, radius, 0, TAU)
      ctx.fill()
    }

    // Rocket streaks
    ctx.lineCap = 'round'
    for (const r of rockets) {
      // Soft halo around the rocket head
      ctx.globalAlpha = 0.28
      ctx.fillStyle = '#FFE3A6'
      ctx.beginPath()
      ctx.arc(r.x, r.y, 7, 0, TAU)
      ctx.fill()

      ctx.globalAlpha = 0.95
      ctx.strokeStyle = '#FFF3D6'
      ctx.lineWidth = 2.4
      ctx.beginPath()
      ctx.moveTo(r.px, r.py)
      ctx.lineTo(r.x, r.y)
      ctx.stroke()

      ctx.globalAlpha = 1
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.arc(r.x, r.y, 2.6, 0, TAU)
      ctx.fill()
    }

    // Sparks
    for (const s of sparks) {
      const lifeRatio = clamp(s.life / s.maxLife, 0, 1)
      let alpha = lifeRatio
      if (s.glitter) {
        alpha *= 0.3 + 0.7 * Math.abs(Math.sin(time * 38 + s.flicker))
      }

      ctx.strokeStyle = s.color
      ctx.fillStyle = s.color
      const dx = s.x - s.px
      const dy = s.y - s.py

      if (dx * dx + dy * dy > 0.35) {
        ctx.globalAlpha = alpha * 0.9
        ctx.lineWidth = s.size
        ctx.beginPath()
        ctx.moveTo(s.px, s.py)
        ctx.lineTo(s.x, s.y)
        ctx.stroke()
      }

      // Bright core plus a faint bloom for a luminous, champagne sparkle.
      ctx.globalAlpha = alpha * 0.16
      ctx.beginPath()
      ctx.arc(s.x, s.y, s.size * 2.1, 0, TAU)
      ctx.fill()

      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.arc(s.x, s.y, s.size * 0.62, 0, TAU)
      ctx.fill()
    }

    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }

  function frame(now: number) {
    if (destroyed || paused) {
      rafId = null
      return
    }
    const dt = lastFrame === 0 ? 0 : Math.min((now - lastFrame) / 1000, 0.05)
    lastFrame = now
    if (dt > 0) update(dt)
    draw()
    rafId = requestAnimationFrame(frame)
  }

  function startLoop() {
    if (rafId !== null || destroyed || paused) return
    lastFrame = 0
    rafId = requestAnimationFrame(frame)
  }

  function pause() {
    paused = true
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  function resume() {
    if (destroyed) return
    paused = false
    startLoop()
  }

  function setMode(next: FireworkMode) {
    mode = next
    finaleIndex = 0
    burstTimer = next === 'finale' ? 0.1 : next === 'ambient' ? 0.5 : Number.POSITIVE_INFINITY
  }

  function launchAt(clientX: number, clientY: number) {
    if (mode !== 'finale') return
    const targetX = clamp(clientX, 0.08 * w, 0.92 * w)
    const targetY = clamp(clientY, 0.12 * h, 0.68 * h)
    const kind: BurstKind = Math.random() < 0.3 ? 'willow' : pickBurstKind()
    launchRocket({
      targetX,
      targetY,
      kind,
      duration: rand(0.78, 1.0),
    })
  }

  function handleResize() {
    resize()
  }

  function destroy() {
    destroyed = true
    pause()
    window.removeEventListener('resize', handleResize)
    sparks = []
    rockets = []
    flashes = []
    dust = []
  }

  resize()
  setMode(initialMode)
  window.addEventListener('resize', handleResize)
  startLoop()

  return { setMode, launchAt, pause, resume, destroy }
}
