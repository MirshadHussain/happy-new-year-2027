import { motion, useReducedMotion } from 'framer-motion'
import { Check, WandSparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { EXPERIENCE } from '../../config/experience'
import { RELATIONSHIPS } from '../../config/relationships'
import { useHeadingFocus } from '../../hooks/useHeadingFocus'
import { cn } from '../../lib/cn'
import { riseVariants, stageVariants } from '../../lib/motion'
import type { GreetingId, RelationshipId } from '../../types/greeting'
import { GoldButton } from '../ui/GoldButton'

const SELECT_DELAY_MS = 430
const REDUCED_SELECT_DELAY_MS = 140

interface RelationshipStageProps {
  selectedId: GreetingId | null
  onSelect: (id: RelationshipId) => void
  onSkip: () => void
}

/**
 * Stage B — the visitor tells us how they know Mirshad, or skips straight to
 * the universal wish. Selecting a card plays a short confirmation flourish
 * before the message stage takes over.
 */
export function RelationshipStage({ selectedId, onSelect, onSkip }: RelationshipStageProps) {
  const reduceMotion = Boolean(useReducedMotion())
  const headingRef = useHeadingFocus<HTMLHeadingElement>()
  const [pendingId, setPendingId] = useState<RelationshipId | null>(null)
  const timerRef = useRef<number | null>(null)
  const copy = EXPERIENCE.select

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  const isLocked = pendingId !== null

  const handleSelect = (id: RelationshipId) => {
    if (isLocked) return
    setPendingId(id)
    timerRef.current = window.setTimeout(
      () => {
        timerRef.current = null
        onSelect(id)
      },
      reduceMotion ? REDUCED_SELECT_DELAY_MS : SELECT_DELAY_MS,
    )
  }

  const handleSkip = () => {
    if (isLocked) return
    onSkip()
  }

  return (
    <motion.section
      variants={stageVariants(reduceMotion)}
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-labelledby="select-title"
      className="relative mx-auto flex min-h-dvh w-full max-w-5xl flex-col justify-center px-5 pb-12 pt-24 sm:px-8 sm:pb-14 sm:pt-28 lg:pb-12"
    >
      <motion.header variants={riseVariants(reduceMotion)} className="mx-auto max-w-2xl text-center">
        <p className="inline-flex items-center gap-3 pl-[0.3em] text-[10.5px] font-semibold uppercase tracking-[0.3em] text-gold-300/85 sm:text-[11px]">
          <span aria-hidden="true" className="h-px w-6 bg-gold-300/50" />
          {copy.eyebrow}
          <span aria-hidden="true" className="h-px w-6 bg-gold-300/50" />
        </p>
        <h1
          ref={headingRef}
          id="select-title"
          tabIndex={-1}
          className="mt-5 text-balance font-display text-[clamp(1.9rem,5.4vw,3.2rem)] font-medium leading-[1.14] tracking-[-0.015em] text-ivory outline-none"
        >
          {copy.title}
        </h1>
        <p className="mt-4 font-display text-[clamp(1.2rem,3.6vw,1.65rem)] italic text-gold-200/95 sm:mt-5">
          {copy.question}
        </p>
      </motion.header>

      <motion.ul
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.055 } },
        }}
        className="mx-auto mt-7 grid w-full max-w-3xl list-none grid-cols-2 gap-2.5 p-0 sm:mt-9 sm:gap-4 md:max-w-none md:grid-cols-3"
      >
        {RELATIONSHIPS.map((option) => {
          const Icon = option.icon
          const isSelected = pendingId !== null ? pendingId === option.id : selectedId === option.id

          return (
            <motion.li key={option.id} variants={riseVariants(reduceMotion, 16)} className="h-full">
              <motion.button
                type="button"
                onClick={() => handleSelect(option.id)}
                aria-label={option.label}
                aria-pressed={isSelected}
                whileHover={reduceMotion || isLocked ? undefined : { y: -4 }}
                whileTap={reduceMotion ? undefined : { scale: 0.975 }}
                className={cn(
                  'group relative flex h-full min-h-[142px] w-full flex-col items-start gap-3 rounded-2xl border p-3.5 text-left backdrop-blur-md transition-[background-color,border-color,box-shadow,color] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-200 sm:min-h-[160px] sm:rounded-[22px] sm:p-5',
                  isSelected
                    ? 'border-gold-300/70 bg-gold-300/[0.085] shadow-[0_22px_50px_-24px_rgba(231,201,139,0.65),inset_0_1px_0_rgba(255,255,255,0.14)]'
                    : 'border-white/[0.08] bg-[linear-gradient(155deg,rgba(255,255,255,0.065)_0%,rgba(255,255,255,0.028)_55%,rgba(255,255,255,0.015)_100%)] hover:border-gold-300/40 hover:bg-white/[0.065] hover:shadow-[0_24px_50px_-26px_rgba(0,0,0,0.9),0_0_0_1px_rgba(231,201,139,0.08)]',
                )}
              >
                {/* Soft champagne glow */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(120%_90%_at_50%_0%,rgba(231,201,139,0.16),transparent_62%)] transition-opacity duration-500',
                    isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
                  )}
                />

                {/* Selection pulse ring */}
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={isSelected ? { opacity: [0.85, 0], scale: [1, 1.07] } : { opacity: 0 }}
                  transition={{ duration: 0.65, ease: 'easeOut' }}
                  className="pointer-events-none absolute -inset-px rounded-[inherit] ring-2 ring-gold-300/70"
                />

                <span className="relative flex w-full items-start justify-between">
                  <span
                    className={cn(
                      'grid h-10 w-10 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-500 ease-out sm:h-12 sm:w-12',
                      isSelected
                        ? 'scale-105 border-gold-300/70 bg-gold-300/[0.16] text-gold-100'
                        : 'border-gold-300/20 bg-gold-300/[0.06] text-gold-200 group-hover:scale-105 group-hover:border-gold-300/50 group-hover:bg-gold-300/[0.11] group-hover:text-gold-100',
                    )}
                  >
                    <Icon size={19} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid h-6 w-6 place-items-center rounded-full bg-gold-300 text-[#17110a] shadow-[0_0_18px_-2px_rgba(231,201,139,0.7)] transition-[transform,opacity] duration-300 ease-out',
                      isSelected ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
                    )}
                  >
                    <Check size={13} strokeWidth={3} />
                  </span>
                </span>

                <span className="relative mt-auto block">
                  <span className="block font-display text-[16px] font-medium leading-tight text-ivory sm:text-[19px]">
                    {option.label}
                  </span>
                  <span className="mt-1 block text-[11.5px] leading-snug text-ivory/50 sm:text-xs">
                    {option.tagline}
                  </span>
                </span>
              </motion.button>
            </motion.li>
          )
        })}
      </motion.ul>

      <motion.div variants={riseVariants(reduceMotion)} className="mt-8 flex flex-col items-center text-center sm:mt-10">
        <GoldButton
          variant="ghost"
          size="md"
          onClick={handleSkip}
          disabled={isLocked}
          icon={<WandSparkles size={16} strokeWidth={1.75} />}
          iconPosition="left"
        >
          {copy.skip}
        </GoldButton>
        <p className="mt-3 text-xs leading-relaxed text-ivory/40">{copy.skipHint}</p>
      </motion.div>
    </motion.section>
  )
}
