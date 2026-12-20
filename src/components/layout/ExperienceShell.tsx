import type { ReactNode } from 'react'
import type { AmbientSound } from '../../hooks/useAmbientSound'
import { AmbientBackground } from './AmbientBackground'
import { TopBar } from './TopBar'

interface ExperienceShellProps {
  sound: AmbientSound
  /** Optional full-viewport backdrop layer, e.g. the fireworks canvas. */
  backdrop?: ReactNode
  children: ReactNode
}

/**
 * Persistent frame around every stage: atmospheric background, top bar,
 * optional canvas layer and the main landmark holding the active stage.
 */
export function ExperienceShell({ sound, backdrop, children }: ExperienceShellProps) {
  return (
    <div className="relative isolate min-h-dvh w-full overflow-x-clip bg-midnight font-sans text-ivory antialiased">
      <AmbientBackground />
      <TopBar sound={sound} />
      {backdrop}
      <main className="relative z-10">{children}</main>
    </div>
  )
}
