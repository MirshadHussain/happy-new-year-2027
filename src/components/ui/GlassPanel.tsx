import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /** Adds a centred champagne hairline along the top edge. */
  hairline?: boolean
}

/**
 * Refined glass surface: deep translucent navy so text stays readable over
 * the animated canvas, with a soft inner highlight and optional gold hairline.
 */
export function GlassPanel({ children, className, hairline = true, ...rest }: GlassPanelProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[26px] border border-white/[0.09] bg-[linear-gradient(160deg,rgba(22,31,64,0.72)_0%,rgba(11,16,36,0.64)_52%,rgba(7,10,24,0.7)_100%)] shadow-[0_36px_90px_-34px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md sm:rounded-[32px]',
        className,
      )}
      {...rest}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-48 w-2/3 -translate-x-1/2 rounded-full bg-gold-300/[0.09] blur-3xl"
      />
      {hairline && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold-300/80 to-transparent"
        />
      )}
      {children}
    </div>
  )
}
