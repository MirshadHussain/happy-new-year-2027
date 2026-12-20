import { EXPERIENCE } from '../../config/experience'
import type { AmbientSound } from '../../hooks/useAmbientSound'
import { SoundToggle } from '../ui/SoundToggle'

interface TopBarProps {
  sound: AmbientSound
}

/** Minimal persistent chrome: monogram + signature on the left, sound on the right. */
export function TopBar({ sound }: TopBarProps) {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 pb-4 pt-[max(1.15rem,env(safe-area-inset-top))] sm:px-8 sm:pt-[max(1.5rem,env(safe-area-inset-top))]">
        <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-3">
          <span
            aria-hidden="true"
            className="grid h-9 w-9 place-items-center rounded-full border border-gold-300/35 bg-white/[0.03] font-display text-[17px] italic leading-none text-gold-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md"
          >
            {EXPERIENCE.brand.monogram}
          </span>
          <span className="font-display text-[17px] italic tracking-wide text-ivory/85 sm:text-lg">
            {EXPERIENCE.brand.name}
          </span>
        </div>
        <div className="pointer-events-auto">
          <SoundToggle supported={sound.supported} enabled={sound.enabled} onToggle={sound.toggle} />
        </div>
      </div>
    </header>
  )
}
