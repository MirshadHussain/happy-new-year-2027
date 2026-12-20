import { useEffect, useRef } from 'react'

/**
 * Moves focus to a stage's heading when it mounts so keyboard and screen
 * reader users land at the start of the new chapter after a transition.
 */
export function useHeadingFocus<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
  }, [])

  return ref
}
