import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { springPress } from '../../lib/motion'

type GoldButtonVariant = 'primary' | 'ghost' | 'quiet'
type GoldButtonSize = 'md' | 'lg'

interface GoldButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: GoldButtonVariant
  size?: GoldButtonSize
  icon?: ReactNode
  iconPosition?: 'left' | 'right'
  fullWidth?: boolean
  children: ReactNode
}

const BASE =
  'group relative inline-flex select-none items-center justify-center rounded-full font-sans font-semibold tracking-[0.01em] transition-[color,background-color,border-color,box-shadow] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-200 disabled:cursor-not-allowed disabled:opacity-60'

const VARIANTS: Record<GoldButtonVariant, string> = {
  primary:
    'overflow-hidden bg-[linear-gradient(135deg,#FBF0D8_0%,#E9CD92_36%,#D3A963_68%,#B98C4E_100%)] text-[#17110A] shadow-[0_12px_36px_-12px_rgba(226,188,116,0.7),inset_0_1px_0_rgba(255,255,255,0.6)] hover:shadow-[0_18px_46px_-12px_rgba(232,196,126,0.85),inset_0_1px_0_rgba(255,255,255,0.65)]',
  ghost:
    'border border-gold-300/25 bg-white/[0.035] text-gold-100 backdrop-blur-md hover:border-gold-300/55 hover:bg-gold-300/[0.09] hover:text-white',
  quiet:
    'text-ivory/60 hover:text-gold-200',
}

const SIZES: Record<GoldButtonSize, string> = {
  md: 'min-h-12 px-6 text-[14px]',
  lg: 'min-h-[54px] px-8 text-[15px]',
}

export function GoldButton({
  variant = 'primary',
  size = 'lg',
  icon,
  iconPosition = 'right',
  fullWidth = false,
  className,
  children,
  type = 'button',
  ...rest
}: GoldButtonProps) {
  const iconNode = icon ? (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center transition-transform duration-300 ease-out',
        iconPosition === 'right' && 'group-hover:translate-x-0.5',
        iconPosition === 'left' && 'group-hover:-translate-x-0.5',
      )}
    >
      {icon}
    </span>
  ) : null

  return (
    <motion.button
      type={type}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={springPress}
      className={cn(
        BASE,
        VARIANTS[variant],
        variant === 'quiet' ? 'min-h-11 px-3 text-[13.5px]' : SIZES[size],
        fullWidth && 'w-full sm:w-auto',
        className,
      )}
      {...rest}
    >
      {variant === 'primary' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[170%] -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[260%] motion-reduce:hidden"
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-2.5">
        {iconPosition === 'left' && iconNode}
        <span>{children}</span>
        {iconPosition === 'right' && iconNode}
      </span>
    </motion.button>
  )
}
