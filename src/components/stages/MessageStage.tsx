import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Sparkles, WandSparkles } from 'lucide-react'
import { EXPERIENCE } from '../../config/experience'
import { RELATIONSHIPS } from '../../config/relationships'
import { useHeadingFocus } from '../../hooks/useHeadingFocus'
import { cn } from '../../lib/cn'
import { EASE_GLIDE, EASE_LUXE, riseVariants, stageVariants } from '../../lib/motion'
import type { GreetingMessage } from '../../types/greeting'
import { GlassPanel } from '../ui/GlassPanel'
import { GoldButton } from '../ui/GoldButton'

interface MessageStageProps {
  greeting: GreetingMessage
  onCelebrate: () => void
  onChange: () => void
}

/**
 * Stage C — the personalised letter. A perspective lift, a soft light sweep
 * and staggered editorial typography make the reveal feel cinematic without
 * delaying the reader.
 */
export function MessageStage({ greeting, onCelebrate, onChange }: MessageStageProps) {
  const reduceMotion = Boolean(useReducedMotion())
  const headingRef = useHeadingFocus<HTMLHeadingElement>()
  const copy = EXPERIENCE.message

  const relation = RELATIONSHIPS.find((item) => item.id === greeting.id)
  const ChipIcon = relation?.icon ?? WandSparkles

  return (
    <motion.section
      variants={stageVariants(reduceMotion)}
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-labelledby="message-title"
      className="relative mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-center justify-center px-5 pb-16 pt-28 sm:px-8 sm:pb-20 sm:pt-32"
    >
      {/* Category chip */}
      <motion.div
        initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0.2 : 0.6, ease: EASE_LUXE, delay: reduceMotion ? 0 : 0.08 }}
        className="inline-flex items-center gap-2 rounded-full border border-gold-300/25 bg-gold-300/[0.06] px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.26em] text-gold-200 backdrop-blur-md sm:text-[11px]"
      >
        <ChipIcon size={13} strokeWidth={1.8} aria-hidden="true" />
        <span className="pl-[0.06em]">{greeting.eyebrow}</span>
      </motion.div>

      {/* Letter */}
      <div className="mt-6 w-full sm:mt-8" style={{ perspective: reduceMotion ? undefined : 1400 }}>
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 38, rotateX: reduceMotion ? 0 : 9, scale: reduceMotion ? 1 : 0.965 }}
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          transition={{ duration: reduceMotion ? 0.25 : 0.95, ease: EASE_LUXE, delay: reduceMotion ? 0 : 0.18 }}
          style={{ transformOrigin: '50% 20%' }}
        >
          <GlassPanel className="px-6 py-8 sm:px-12 sm:py-12">
            {/* One-time light sweep across the glass */}
            {!reduceMotion && (
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.075] to-transparent"
                initial={{ x: '-120%', opacity: 0 }}
                animate={{ x: '330%', opacity: [0, 1, 0] }}
                transition={{ duration: 1.7, ease: EASE_GLIDE, delay: 0.6 }}
              />
            )}

            <motion.div
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: reduceMotion ? 0 : 0.11,
                    delayChildren: reduceMotion ? 0 : 0.5,
                  },
                },
              }}
              initial="hidden"
              animate="visible"
              className="relative"
            >
              {/* Ornament */}
              <motion.div
                variants={riseVariants(reduceMotion, 12)}
                aria-hidden="true"
                className="mx-auto mb-5 flex items-center justify-center gap-2.5 text-gold-300/85"
              >
                <span className="h-px w-8 bg-gradient-to-r from-transparent to-gold-300/60" />
                <Sparkles size={14} strokeWidth={1.5} />
                <span className="h-px w-8 bg-gradient-to-l from-transparent to-gold-300/60" />
              </motion.div>

              <motion.h1
                ref={headingRef}
                id="message-title"
                tabIndex={-1}
                variants={riseVariants(reduceMotion, 14)}
                className="text-balance text-center font-display text-[clamp(1.6rem,5.4vw,2.45rem)] font-medium leading-[1.18] tracking-[-0.01em] text-ivory outline-none"
              >
                {greeting.title}
              </motion.h1>

              <motion.span
                variants={riseVariants(reduceMotion, 10)}
                aria-hidden="true"
                className="mx-auto mt-5 block h-px w-16 bg-gradient-to-r from-transparent via-gold-300/80 to-transparent"
              />

              <div className="mt-6 space-y-4 sm:mt-7 sm:space-y-5">
                {greeting.paragraphs.map((paragraph, index) => (
                  <motion.p
                    key={paragraph.slice(0, 24)}
                    variants={riseVariants(reduceMotion, 14)}
                    className={cn(
                      'text-pretty text-[15px] leading-[1.85] text-ivory/80 sm:text-[16.5px] sm:leading-[1.9]',
                      index === 0 &&
                        'first-letter:float-left first-letter:mr-2 first-letter:mt-[0.1em] first-letter:font-display first-letter:text-[2.95em] first-letter:font-medium first-letter:leading-[0.78] first-letter:text-gold-200',
                    )}
                  >
                    {paragraph}
                  </motion.p>
                ))}
              </div>

              <motion.div
                variants={riseVariants(reduceMotion, 14)}
                className="mt-8 flex flex-col items-end gap-1 text-right"
              >
                <span className="text-[13px] text-ivory/55 sm:text-sm">{greeting.signoff}</span>
                <span className="text-gold-gradient font-display text-[26px] italic leading-tight sm:text-[30px]">
                  {greeting.signature}
                </span>
              </motion.div>
            </motion.div>
          </GlassPanel>
        </motion.div>
      </div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0.2 : 0.7, ease: EASE_LUXE, delay: reduceMotion ? 0 : 0.95 }}
        className="mt-8 flex w-full flex-col items-center gap-2.5 sm:mt-9 sm:gap-3"
      >
        <GoldButton
          size="lg"
          fullWidth
          onClick={onCelebrate}
          icon={<Sparkles size={17} strokeWidth={1.8} />}
        >
          {copy.cta}
        </GoldButton>
        <GoldButton
          variant="quiet"
          size="md"
          onClick={onChange}
          icon={<ArrowLeft size={15} strokeWidth={1.9} />}
          iconPosition="left"
        >
          {copy.change}
        </GoldButton>
      </motion.div>
    </motion.section>
  )
}
