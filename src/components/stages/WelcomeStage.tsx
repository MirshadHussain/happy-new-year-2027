import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { EXPERIENCE } from '../../config/experience'
import { useHeadingFocus } from '../../hooks/useHeadingFocus'
import { cn } from '../../lib/cn'
import { EASE_LUXE, stageVariants } from '../../lib/motion'
import { GoldButton } from '../ui/GoldButton'

interface WelcomeStageProps {
  onContinue: () => void
}

const LINE_CLASSES = [
  'font-display text-[clamp(3rem,13.5vw,7rem)] font-medium leading-[0.95] tracking-[-0.025em] text-ivory',
  'font-display text-[clamp(3rem,13.5vw,7rem)] font-medium italic leading-[1.04] tracking-[-0.02em] text-gold-gradient pr-[0.05em]',
]

/** Stage A — the cinematic first impression. */
export function WelcomeStage({ onContinue }: WelcomeStageProps) {
  const reduceMotion = Boolean(useReducedMotion())
  const headingRef = useHeadingFocus<HTMLHeadingElement>()
  const copy = EXPERIENCE.welcome

  const fadeUp = (delay: number, distance = 18) => ({
    initial: { opacity: 0, y: reduceMotion ? 0 : distance },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduceMotion ? 0.2 : 0.85,
      ease: EASE_LUXE,
      delay: reduceMotion ? 0 : delay,
    },
  })

  return (
    <motion.section
      variants={stageVariants(reduceMotion)}
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-labelledby="welcome-title"
      className="relative mx-auto flex min-h-dvh w-full max-w-4xl flex-col items-center justify-center px-5 pb-16 pt-28 text-center sm:px-8 sm:pb-20 sm:pt-32"
    >
      <motion.p
        {...fadeUp(0.1)}
        className="inline-flex items-center gap-3 pl-[0.38em] text-[10.5px] font-semibold uppercase tracking-[0.38em] text-gold-300/85 sm:text-[11.5px]"
      >
        <span aria-hidden="true" className="h-px w-6 bg-gold-300/50 sm:w-8" />
        {copy.eyebrow}
        <span aria-hidden="true" className="h-px w-6 bg-gold-300/50 sm:w-8" />
      </motion.p>

      <h1
        ref={headingRef}
        id="welcome-title"
        tabIndex={-1}
        aria-label={`${copy.titleLines.join(' ')} ${copy.titleYear}`}
        className="mt-7 w-full outline-none sm:mt-8"
      >
        <span aria-hidden="true" className="block">
          {copy.titleLines.map((line, index) => (
            <span
              key={line}
              className="-mx-[0.05em] -mb-[0.12em] block overflow-hidden px-[0.05em] pb-[0.12em]"
            >
              <motion.span
                className={cn('block', LINE_CLASSES[index])}
                initial={{ y: reduceMotion ? 0 : '114%', opacity: reduceMotion ? 0 : 1 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  duration: reduceMotion ? 0.25 : 1.15,
                  ease: EASE_LUXE,
                  delay: reduceMotion ? 0 : 0.22 + index * 0.16,
                }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </span>
      </h1>

      <motion.div
        {...fadeUp(0.66, 22)}
        aria-hidden="true"
        className="mt-3 flex items-center justify-center gap-4 sm:mt-4 sm:gap-6"
      >
        <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold-300/70 sm:w-20" />
        <span className="text-gold-gradient pl-[0.06em] font-display text-[clamp(3.3rem,15vw,8rem)] font-medium leading-none tracking-[0.06em] drop-shadow-[0_0_36px_rgba(231,201,139,0.25)]">
          {copy.titleYear}
        </span>
        <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold-300/70 sm:w-20" />
      </motion.div>

      <motion.p
        {...fadeUp(0.95)}
        className="mx-auto mt-7 max-w-[33rem] text-balance text-[15px] leading-[1.75] text-ivory/70 sm:mt-8 sm:text-[17px]"
      >
        {copy.supporting}
      </motion.p>

      <motion.div {...fadeUp(1.15)} className="mt-9 sm:mt-10">
        <GoldButton
          size="lg"
          onClick={onContinue}
          icon={<ArrowRight size={17} strokeWidth={2} />}
        >
          {copy.cta}
        </GoldButton>
      </motion.div>
    </motion.section>
  )
}
