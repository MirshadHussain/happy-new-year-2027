import { motion, useReducedMotion } from 'framer-motion'
import { RotateCcw, Share2, Sparkles, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { EXPERIENCE } from '../../config/experience'
import { useHeadingFocus } from '../../hooks/useHeadingFocus'
import { EASE_LUXE, riseVariants, stageVariants } from '../../lib/motion'
import type { GreetingMessage } from '../../types/greeting'
import { GlassPanel } from '../ui/GlassPanel'
import { GoldButton } from '../ui/GoldButton'

interface CelebrationStageProps {
  greeting: GreetingMessage
  onReplay: () => void
  onChange: () => void
}

/**
 * Stage D — the finale. Fireworks take over the canvas, a recipient-aware
 * dedication and gratitude note close the experience, and the visitor can
 * replay, change their answer, or share the wish.
 */
export function CelebrationStage({ greeting, onReplay, onChange }: CelebrationStageProps) {
  const reduceMotion = Boolean(useReducedMotion())
  const headingRef = useHeadingFocus<HTMLHeadingElement>()
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)
  const copy = EXPERIENCE.celebration

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  const handleShare = async () => {
    const url = window.location.href
    const text = `${copy.shareText} ${url}`
    const shareData = { title: copy.shareTitle, text: copy.shareText, url }

    try {
      if (typeof navigator.share === 'function') {
        await navigator.share(shareData)
        return
      }
    } catch (error) {
      // The visitor dismissed the native share sheet — do nothing else.
      if (error instanceof DOMException && error.name === 'AbortError') return
      // Any other failure falls through to the clipboard / WhatsApp fallback.
    }

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        if (timerRef.current !== null) window.clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null
          setCopied(false)
        }, 2400)
        return
      }
    } catch {
      // Clipboard permission denied — fall through to WhatsApp.
    }

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <motion.section
      variants={stageVariants(reduceMotion)}
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-labelledby="celebration-title"
      className="relative mx-auto flex min-h-dvh w-full max-w-4xl flex-col items-center justify-center px-5 pb-12 pt-28 text-center sm:px-8 sm:pb-14 sm:pt-28 lg:pb-10 lg:pt-24"
    >
      <motion.p
        variants={riseVariants(reduceMotion)}
        className="inline-flex items-center gap-3 pl-[0.38em] text-[10.5px] font-semibold uppercase tracking-[0.38em] text-gold-300/85 sm:text-[11.5px]"
      >
        <span aria-hidden="true" className="h-px w-6 bg-gold-300/50 sm:w-8" />
        {copy.eyebrow}
        <span aria-hidden="true" className="h-px w-6 bg-gold-300/50 sm:w-8" />
      </motion.p>

      <motion.p
        variants={riseVariants(reduceMotion)}
        className="mt-5 max-w-xl text-balance font-display text-[17px] italic leading-relaxed text-gold-200/90 sm:text-xl"
      >
        {greeting.dedication}
      </motion.p>

      <motion.h1
        ref={headingRef}
        id="celebration-title"
        tabIndex={-1}
        aria-label={`${copy.titleTop} ${copy.titleYear}`}
        variants={riseVariants(reduceMotion, 18)}
        className="mt-5 w-full outline-none sm:mt-6"
      >
        <span aria-hidden="true" className="block">
          <span className="block text-balance font-display text-[clamp(2.3rem,8.6vw,5rem)] font-medium leading-[1.02] tracking-[-0.02em] text-ivory">
            {copy.titleTop}
          </span>
          <span className="text-gold-gradient mt-1 block pl-[0.03em] font-display text-[clamp(3.6rem,15vw,8.5rem)] font-medium italic leading-[1] tracking-[0.02em] drop-shadow-[0_0_44px_rgba(231,201,139,0.28)]">
            {copy.titleYear}
          </span>
        </span>
      </motion.h1>

      <motion.div variants={riseVariants(reduceMotion, 18)} className="mt-7 w-full max-w-2xl sm:mt-8">
        <GlassPanel className="px-6 py-7 sm:px-10 sm:py-8">
          <p className="text-pretty text-[15px] leading-[1.85] text-ivory/80 sm:text-[16.5px] sm:leading-[1.9]">
            {copy.gratitude}
          </p>
          <div className="mt-6 flex flex-col items-center gap-1">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-ivory/45 sm:text-[11px]">
              {copy.gratitudeSignoff}
            </span>
            <span className="text-gold-gradient font-display text-[26px] italic leading-tight sm:text-[30px]">
              {copy.signature}
            </span>
          </div>
        </GlassPanel>
      </motion.div>

      <motion.div
        variants={riseVariants(reduceMotion)}
        className="mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center"
      >
        <GoldButton
          size="lg"
          fullWidth
          onClick={onReplay}
          icon={<RotateCcw size={16} strokeWidth={1.9} />}
          iconPosition="left"
        >
          {copy.replay}
        </GoldButton>
        <GoldButton
          variant="ghost"
          size="lg"
          fullWidth
          onClick={onChange}
          icon={<Users size={16} strokeWidth={1.75} />}
          iconPosition="left"
        >
          {copy.change}
        </GoldButton>
        <GoldButton
          variant="quiet"
          size="md"
          onClick={() => {
            void handleShare()
          }}
          icon={<Share2 size={15} strokeWidth={1.8} />}
          iconPosition="left"
        >
          {copied ? copy.shareCopied : copy.share}
        </GoldButton>
      </motion.div>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? 'Link copied to clipboard' : ''}
      </span>

      {!reduceMotion && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: EASE_LUXE, delay: 1.4 }}
          className="mt-6 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory/35 sm:text-[10.5px]"
        >
          <Sparkles size={12} strokeWidth={1.6} aria-hidden="true" />
          {copy.tapHint}
        </motion.p>
      )}
    </motion.section>
  )
}
