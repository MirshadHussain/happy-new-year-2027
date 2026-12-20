import { Globe, HandHeart, HeartHandshake, House, PartyPopper, Sparkles } from 'lucide-react'
import type { RelationshipOption } from '../types/greeting'

/**
 * Relationship cards shown in Stage B.
 * Order here is the order rendered on screen.
 */
export const RELATIONSHIPS: readonly RelationshipOption[] = [
  {
    id: 'best-friend',
    label: 'Best Friend',
    tagline: 'My partner in every memory',
    icon: HeartHandshake,
  },
  {
    id: 'close-friend',
    label: 'Close Friend',
    tagline: 'One of my favourite people',
    icon: HandHeart,
  },
  {
    id: 'someone-special',
    label: 'Someone Special',
    tagline: 'You know who you are',
    icon: Sparkles,
  },
  {
    id: 'family',
    label: 'Family',
    tagline: 'My roots and my home',
    icon: House,
  },
  {
    id: 'friend',
    label: 'Friend',
    tagline: 'Good vibes, great company',
    icon: PartyPopper,
  },
  {
    id: 'visitor',
    label: 'Just Visiting',
    tagline: 'Glad the year brought you here',
    icon: Globe,
  },
]
