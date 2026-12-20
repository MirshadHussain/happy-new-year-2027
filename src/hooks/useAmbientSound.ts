import { useCallback, useEffect, useRef, useState } from 'react'
import { createAmbientEngine, isAmbientAudioSupported, type AmbientEngine } from '../lib/ambientAudio'

export interface AmbientSound {
  /** False when the browser has no Web Audio support — the toggle is then hidden. */
  supported: boolean
  /** Always starts as false: sound is strictly opt-in. */
  enabled: boolean
  toggle: () => void
}

/**
 * React wrapper around the synthesised ambient engine.
 * The AudioContext is only created inside the click handler, so nothing
 * plays (and no audio resources are allocated) until the visitor asks for it.
 */
export function useAmbientSound(): AmbientSound {
  const [supported] = useState<boolean>(() => isAmbientAudioSupported())
  const [enabled, setEnabled] = useState(false)
  const engineRef = useRef<AmbientEngine | null>(null)
  const enabledRef = useRef(false)

  useEffect(() => {
    return () => {
      engineRef.current?.dispose()
      engineRef.current = null
    }
  }, [])

  // Pause while the tab is hidden; resume only if the visitor left sound on.
  useEffect(() => {
    if (!supported) return
    const handleVisibility = () => {
      const engine = engineRef.current
      if (!engine || !enabledRef.current) return
      if (document.hidden) engine.stop()
      else void engine.start().catch(() => undefined)
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [supported])

  const toggle = useCallback(() => {
    if (!supported) return
    const next = !enabledRef.current
    enabledRef.current = next
    setEnabled(next)

    if (next) {
      if (!engineRef.current) {
        engineRef.current = createAmbientEngine()
      }
      const engine = engineRef.current
      if (!engine) {
        enabledRef.current = false
        setEnabled(false)
        return
      }
      engine.start().catch(() => {
        // Audio was blocked or failed to start — quietly return to silent mode.
        enabledRef.current = false
        setEnabled(false)
        engine.stop()
      })
    } else {
      engineRef.current?.stop()
    }
  }, [supported])

  return { supported, enabled, toggle }
}
