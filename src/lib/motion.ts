import type { Transition, Variants } from 'framer-motion'

/** Signature easing curves shared by every animated element. */
export const EASE_LUXE: [number, number, number, number] = [0.22, 1, 0.36, 1]
export const EASE_SOFT: [number, number, number, number] = [0.4, 0, 0.2, 1]
export const EASE_GLIDE: [number, number, number, number] = [0.65, 0, 0.35, 1]

/** Consistent timing scale (seconds). */
export const DURATION = {
  fast: 0.25,
  base: 0.5,
  slow: 0.8,
  cinematic: 1.1,
} as const

export const springPress: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 30,
  mass: 0.7,
}

/** Page-level transition used by every stage inside <AnimatePresence mode="wait">. */
export function stageVariants(reduceMotion: boolean): Variants {
  return {
    hidden: {
      opacity: 0,
      y: reduceMotion ? 0 : 22,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0.2 : 0.7,
        ease: EASE_LUXE,
        when: 'beforeChildren',
        staggerChildren: reduceMotion ? 0 : 0.09,
        delayChildren: reduceMotion ? 0 : 0.05,
      },
    },
    exit: {
      opacity: 0,
      y: reduceMotion ? 0 : -14,
      transition: {
        duration: reduceMotion ? 0.12 : 0.32,
        ease: EASE_SOFT,
      },
    },
  }
}

/** Child reveal: a soft rise and fade that inherits the parent's stagger. */
export function riseVariants(reduceMotion: boolean, distance = 22): Variants {
  return {
    hidden: {
      opacity: 0,
      y: reduceMotion ? 0 : distance,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0.2 : 0.75,
        ease: EASE_LUXE,
      },
    },
  }
}
