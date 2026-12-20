import { describe, expect, it } from 'vitest'
import { DEFAULT_GREETING_ID, GREETINGS, getGreeting } from '../config/messages'
import { RELATIONSHIPS } from '../config/relationships'
import type { GreetingId } from '../types/greeting'

describe('greeting messages configuration', () => {
  it('defines one message per relationship plus the universal fallback', () => {
    const relationshipIds = RELATIONSHIPS.map((relationship) => relationship.id)

    expect(relationshipIds).toHaveLength(6)
    for (const id of relationshipIds) {
      expect(GREETINGS[id]).toBeDefined()
      expect(GREETINGS[id].id).toBe(id)
    }

    expect(GREETINGS.universal).toBeDefined()
    expect(Object.keys(GREETINGS)).toHaveLength(7)
  })

  it('keeps every message complete and signed by Mirshad', () => {
    for (const message of Object.values(GREETINGS)) {
      expect(message.title.trim().length).toBeGreaterThan(0)
      expect(message.eyebrow.trim().length).toBeGreaterThan(0)
      expect(message.paragraphs.length).toBeGreaterThanOrEqual(2)
      for (const paragraph of message.paragraphs) {
        expect(paragraph.trim().length).toBeGreaterThan(40)
      }
      expect(message.signoff.trim().length).toBeGreaterThan(0)
      expect(message.signature).toBe('Mirshad')
      expect(message.dedication.trim().length).toBeGreaterThan(0)
    }
  })

  it('gives all seven messages distinct copy', () => {
    const bodies = Object.values(GREETINGS).map((message) =>
      [message.title, ...message.paragraphs].join(' '),
    )
    expect(new Set(bodies).size).toBe(bodies.length)

    const titles = Object.values(GREETINGS).map((message) => message.title)
    expect(new Set(titles).size).toBe(titles.length)
  })

  it('always resolves to a complete message, falling back to the universal wish', () => {
    expect(DEFAULT_GREETING_ID).toBe('universal')
    expect(getGreeting(null)).toBe(GREETINGS.universal)
    expect(getGreeting(undefined)).toBe(GREETINGS.universal)
    expect(getGreeting('not-a-real-id' as GreetingId)).toBe(GREETINGS.universal)
    expect(getGreeting('family')).toBe(GREETINGS.family)
  })
})
