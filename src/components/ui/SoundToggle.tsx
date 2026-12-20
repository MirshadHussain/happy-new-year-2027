import { Volume2, VolumeX } from 'lucide-react'
import { cn } from '../../lib/cn'

interface SoundToggleProps {
  supported: boolean
  enabled: boolean
  onToggle: () => void
}

/**
 * Opt-in ambient sound control. Hidden entirely when Web Audio is unavailable.
 * Uses aria-pressed so assistive tech announces the on/off state.
 */
export function SoundToggle({ supported, enabled, onToggle }: SoundToggleProps) {
  if (!supported) return null

  const label = enabled ? 'Turn ambient sound off' : 'Turn ambient sound on'

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={label}
      title={label}
      className={cn(
        'group inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border px-3.5 backdrop-blur-md transition-[color,background-color,border-color,box-shadow] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-200 sm:px-4',
        enabled
          ? 'border-gold-300/50 bg-gold-300/[0.11] text-gold-100 shadow-[0_0_26px_-8px_rgba(226,188,116,0.65)]'
          : 'border-white/10 bg-white/[0.04] text-ivory/65 hover:border-gold-300/35 hover:text-gold-100',
      )}
    >
      {enabled ? (
        <Volume2 size={16} strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <VolumeX size={16} strokeWidth={1.75} aria-hidden="true" />
      )}
      <span className="hidden text-[10px] font-semibold uppercase tracking-[0.22em] sm:inline">
        {enabled ? 'Sound on' : 'Sound off'}
      </span>
      {enabled && (
        <span aria-hidden="true" className="flex items-end gap-[2px] sm:hidden">
          <span className="eq-bar h-2 w-[2px] rounded-full bg-gold-200" />
          <span className="eq-bar eq-bar-2 h-3 w-[2px] rounded-full bg-gold-200" />
          <span className="eq-bar eq-bar-3 h-1.5 w-[2px] rounded-full bg-gold-200" />
        </span>
      )}
    </button>
  )
}
