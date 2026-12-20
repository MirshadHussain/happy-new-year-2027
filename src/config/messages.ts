import type { GreetingId, GreetingMessage } from '../types/greeting'

/**
 * Used for "Skip & Surprise Me" and whenever no valid selection exists.
 * Every code path resolves through `getGreeting`, so a visitor can never
 * reach the message or celebration screen without a complete greeting.
 */
export const DEFAULT_GREETING_ID: GreetingId = 'universal'

/**
 * All greeting copy lives in this file — nothing here is duplicated in
 * components. Edit any message here and the experience updates everywhere.
 * Each relationship has its own voice and is signed by Mirshad.
 */
export const GREETINGS: Record<GreetingId, GreetingMessage> = {
  'best-friend': {
    id: 'best-friend',
    eyebrow: 'For my best friend',
    iconLabel: 'Best friend',
    title: 'You’ve been my favourite constant',
    paragraphs: [
      'We’ve collected a lot of memories together — the kind that still make me laugh out loud at the most random moments. Through every high, every mess and every late-night conversation, you’ve been there. That means more to me than I say out loud.',
      'Thank you for knowing me, for keeping my secrets and for always showing up. Here’s to another year of inside jokes, spontaneous plans and celebrating each other’s wins.',
      'May 2027 bring you everything you deserve and then some. I’m so lucky to walk into another year with you in my corner.',
    ],
    signoff: 'Always your friend,',
    signature: 'Mirshad',
    dedication: 'To my best friend — here’s to another unforgettable year.',
  },
  'close-friend': {
    id: 'close-friend',
    eyebrow: 'For a close friend',
    iconLabel: 'Close friend',
    title: 'Thank you for being part of my story',
    paragraphs: [
      'Some people quietly make life lighter just by being in it, and you’re one of them. I’m genuinely grateful for your support, your honesty and the conversations that always leave me thinking.',
      'As this new year begins, I hope it brings you calm where you’ve been tired, courage where you’ve been unsure and success in everything you’ve been working toward.',
      'May 2027 be kind to you — and may we make even more good memories along the way.',
    ],
    signoff: 'With gratitude,',
    signature: 'Mirshad',
    dedication: 'To a dear friend — thank you for everything.',
  },
  'someone-special': {
    id: 'someone-special',
    eyebrow: 'For someone special',
    iconLabel: 'Someone special',
    title: 'Here’s to a year as lovely as you are',
    paragraphs: [
      'There are people who brighten a room, and then there’s you — the kind of person who makes ordinary days feel a little more meaningful. I don’t say it enough, but I’m truly grateful you’re part of my world.',
      'For the new year, I wish you gentle mornings, dreams that come true and a heart that stays light. May you always feel appreciated, celebrated and loved for exactly who you are.',
      'Happy New Year 2027. I hope this year gives you countless reasons to smile — and a few beautiful moments you’ll want to keep forever.',
    ],
    signoff: 'With warmest wishes,',
    signature: 'Mirshad',
    dedication: 'To someone special — may this year be as wonderful as you are.',
  },
  family: {
    id: 'family',
    eyebrow: 'For my family',
    iconLabel: 'Family',
    title: 'My roots, my shelter, my greatest blessing',
    paragraphs: [
      'Everything I am began with you — the values, the laughter, the lessons and the love that never asked for anything in return. No matter where life takes me, home will always be wherever you are.',
      'As we step into 2027, I pray this year brings you good health, peace of mind and joy in the little things. May our home always be filled with warmth, and may we have many more reasons to sit together and smile.',
      'Thank you for everything. I love you more than words can hold.',
    ],
    signoff: 'With all my love and blessings,',
    signature: 'Mirshad',
    dedication: 'To my family — my home, my heart, my everything.',
  },
  friend: {
    id: 'friend',
    eyebrow: 'For a friend',
    iconLabel: 'Friend',
    title: 'Here’s to good times and a brilliant year',
    paragraphs: [
      'Some friendships just click, and ours is one of them. Whether we talk every day or pick up right where we left off, I’m glad life brought you into my circle.',
      'For 2027, I’m wishing you endless laughter, bold moves and every success you’ve been chasing. May your days be full of good news and your year full of moments worth celebrating.',
      'Happy New Year! Let’s make it a good one.',
    ],
    signoff: 'Cheers to you,',
    signature: 'Mirshad',
    dedication: 'To a friend — here’s to a brilliant 2027.',
  },
  visitor: {
    id: 'visitor',
    eyebrow: 'For a new face',
    iconLabel: 'Just visiting',
    title: 'So glad you stopped by',
    paragraphs: [
      'I don’t know how you found your way here, but I’m happy you did. Consider this a warm welcome from my corner of the internet — no occasion needed, just a little gratitude for your visit.',
      'As 2027 begins, I hope it greets you with kindness. May you find joy in unexpected places, strength for whatever comes next and good fortune in all the things you’re hoping to build.',
      'Wishing you a peaceful, prosperous and truly happy New Year.',
    ],
    signoff: 'Warmly,',
    signature: 'Mirshad',
    dedication: 'To a new face — so glad you’re here.',
  },
  universal: {
    id: 'universal',
    eyebrow: 'A wish for you',
    iconLabel: 'A universal wish',
    title: 'May 2027 be your kindest year yet',
    paragraphs: [
      'Whoever you are, wherever this new year finds you — I’m glad our paths crossed, even for a moment. Thank you for stopping by.',
      'May the next twelve months bring you quiet joy, brave beginnings, good health and people who make you feel at home. May you laugh more than you worry, rest when you need to and find your way to everything you’re hoping for.',
      'Happy New Year 2027. Here’s to new chapters, second chances and moments worth remembering.',
    ],
    signoff: 'Wishing you a beautiful year ahead,',
    signature: 'Mirshad',
    dedication: 'To you, whoever you are — this year is yours.',
  },
}

/**
 * Always returns a complete greeting. Unknown or missing ids fall back to
 * the universal message so the UI can never render an empty screen.
 */
export function getGreeting(id: GreetingId | null | undefined): GreetingMessage {
  if (id && Object.prototype.hasOwnProperty.call(GREETINGS, id)) {
    return GREETINGS[id]
  }
  return GREETINGS[DEFAULT_GREETING_ID]
}
