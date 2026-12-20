import { useEffect, useRef } from 'react'
import { createFireworkEngine, type FireworkEngine, type FireworkMode } from './fireworkEngine'

interface FireworksCanvasProps {
  mode: FireworkMode
}

/**
 * Full-viewport, non-interactive canvas layer that renders the ambient dust,
 * welcome fireworks and the finale show. It is only mounted when the visitor
 * has not asked for reduced motion.
 */
export function FireworksCanvas({ mode }: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<FireworkEngine | null>(null)
  const modeRef = useRef(mode)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let ctx: CanvasRenderingContext2D | null = null
    try {
      ctx = canvas.getContext('2d')
    } catch {
      ctx = null
    }
    // Graceful degradation (e.g. unsupported browsers, test environments):
    // the CSS background still carries the atmosphere.
    if (!ctx) return

    const engine = createFireworkEngine({ canvas, ctx, mode: modeRef.current })
    engineRef.current = engine

    const handleVisibility = () => {
      if (document.hidden) engine.pause()
      else engine.resume()
    }
    const handlePointer = (event: PointerEvent) => {
      engine.launchAt(event.clientX, event.clientY)
    }

    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('pointerdown', handlePointer, { passive: true })
    if (document.hidden) engine.pause()

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('pointerdown', handlePointer)
      engine.destroy()
      engineRef.current = null
    }
  }, [])

  useEffect(() => {
    modeRef.current = mode
    engineRef.current?.setMode(mode)
  }, [mode])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
