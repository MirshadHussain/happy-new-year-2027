import type { LucideIcon } from 'lucide-react'

/** The six relationships a visitor can choose from. */
export type RelationshipId =
  | 'best-friend'
  | 'close-friend'
  | 'someone-special'
  | 'family'
  | 'friend'
  | 'visitor'

/**
 * Every greeting that can be shown.
 * `universal` is used for "Skip & Surprise Me" and as the safe fallback.
 */
export type GreetingId = RelationshipId | 'universal'

/** The four chapters of the experience. */
export type Stage = 'welcome' | 'select' | 'message' | 'celebration'

export interface RelationshipOption {
  id: RelationshipId
  label: string
  tagline: string
  icon: LucideIcon
}

export interface GreetingMessage {
  id: GreetingId
  /** Small label shown above the letter, e.g. "For my best friend". */
  eyebrow: string
  /** Short card icon label, kept in the config so copy stays out of components. */
  iconLabel: string
  title: string
  paragraphs: readonly string[]
  signoff: string
  signature: string
  /** Recipient-aware line shown on the celebration screen. */
  dedication: string
}

export interface FlowState {
  stage: Stage
  selectedId: GreetingId | null
}

export type FlowAction =
  | { type: 'START' }
  | { type: 'SELECT'; id: RelationshipId }
  | { type: 'SKIP' }
  | { type: 'CELEBRATE' }
  | { type: 'CHANGE_SELECTION' }
  | { type: 'REPLAY' }
