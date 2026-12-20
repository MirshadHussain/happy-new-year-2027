import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '../App'
import { EXPERIENCE } from '../config/experience'
import { GREETINGS } from '../config/messages'
import { RELATIONSHIPS } from '../config/relationships'
import type { RelationshipOption } from '../types/greeting'

const WAIT = { timeout: 5000 }
const TEST_TIMEOUT = 20000

type User = ReturnType<typeof userEvent.setup>

const cardName = (option: RelationshipOption) => option.label
const optionById = (id: RelationshipOption['id']) => {
  const option = RELATIONSHIPS.find((item) => item.id === id)
  if (!option) throw new Error(`Unknown relationship: ${id}`)
  return option
}

async function openSelection(user: User) {
  render(<App />)

  // Stage A — welcome
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Happy New Year 2027' }),
  ).toBeInTheDocument()
  expect(screen.getByText(EXPERIENCE.welcome.supporting)).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: EXPERIENCE.welcome.cta }))

  // Stage B — relationship selection
  expect(
    await screen.findByRole(
      'heading',
      { level: 1, name: EXPERIENCE.select.title },
      WAIT,
    ),
  ).toBeInTheDocument()

  for (const option of RELATIONSHIPS) {
    expect(screen.getByRole('button', { name: cardName(option) })).toBeInTheDocument()
  }
}

async function expectCelebration(greetingId: keyof typeof GREETINGS) {
  const message = GREETINGS[greetingId]

  // Stage D — celebration
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Happy New Year 2027' }, WAIT),
  ).toBeInTheDocument()
  expect(screen.getByText(message.dedication)).toBeInTheDocument()
  expect(screen.getByText(EXPERIENCE.celebration.gratitude)).toBeInTheDocument()
  expect(
    screen.getByRole('button', { name: EXPERIENCE.celebration.replay }),
  ).toBeInTheDocument()
  expect(
    screen.getByRole('button', { name: EXPERIENCE.celebration.change }),
  ).toBeInTheDocument()
}

describe('Happy New Year 2027 experience', () => {
  it.each(RELATIONSHIPS.map((option) => [option.label, option.id] as const))(
    'reveals a unique, complete message for "%s" and continues to the celebration',
    async (_label, id) => {
      const user = userEvent.setup()
      await openSelection(user)

      const option = optionById(id)
      const message = GREETINGS[id]
      const card = screen.getByRole('button', { name: cardName(option) })

      await user.click(card)
      expect(card).toHaveAttribute('aria-pressed', 'true')

      // Stage C — personalised message
      expect(
        await screen.findByRole('heading', { level: 1, name: message.title }, WAIT),
      ).toBeInTheDocument()
      expect(screen.getByText(message.eyebrow)).toBeInTheDocument()
      for (const paragraph of message.paragraphs) {
        expect(screen.getByText(paragraph)).toBeInTheDocument()
      }
      expect(screen.getByText(message.signoff)).toBeInTheDocument()

      // No other category's message is mixed in
      for (const other of Object.values(GREETINGS)) {
        if (other.id === id) continue
        expect(screen.queryByText(other.title)).not.toBeInTheDocument()
      }

      await user.click(screen.getByRole('button', { name: EXPERIENCE.message.cta }))
      await expectCelebration(id)
    },
    TEST_TIMEOUT,
  )

  it(
    'gives a complete universal wish when the visitor skips selection',
    async () => {
      const user = userEvent.setup()
      await openSelection(user)

      await user.click(screen.getByRole('button', { name: EXPERIENCE.select.skip }))

      const universal = GREETINGS.universal
      const heading = await screen.findByRole(
        'heading',
        { level: 1, name: universal.title },
        WAIT,
      )
      expect(heading).toBeInTheDocument()

      const section = heading.closest('section')
      expect(section).not.toBeNull()
      const letter = within(section as HTMLElement)
      for (const paragraph of universal.paragraphs) {
        expect(letter.getByText(paragraph)).toBeInTheDocument()
      }
      expect(letter.getByText(universal.signoff)).toBeInTheDocument()
      expect(letter.getByText(universal.signature)).toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: EXPERIENCE.message.cta }))
      await expectCelebration('universal')
    },
    TEST_TIMEOUT,
  )

  it(
    'lets the visitor change their answer from the message and from the celebration',
    async () => {
      const user = userEvent.setup()
      await openSelection(user)

      const friend = optionById('friend')
      const family = optionById('family')

      await user.click(screen.getByRole('button', { name: cardName(friend) }))
      await screen.findByRole('heading', { level: 1, name: GREETINGS.friend.title }, WAIT)

      // Back to selection from the message
      await user.click(screen.getByRole('button', { name: EXPERIENCE.message.change }))
      expect(
        await screen.findByRole('heading', { level: 1, name: EXPERIENCE.select.title }, WAIT),
      ).toBeInTheDocument()
      expect(screen.getByRole('button', { name: cardName(friend) })).toHaveAttribute(
        'aria-pressed',
        'true',
      )

      // Pick a different relationship
      await user.click(screen.getByRole('button', { name: cardName(family) }))
      expect(
        await screen.findByRole('heading', { level: 1, name: GREETINGS.family.title }, WAIT),
      ).toBeInTheDocument()
      expect(screen.queryByText(GREETINGS.friend.title)).not.toBeInTheDocument()

      // Into the celebration, then change relationship again
      await user.click(screen.getByRole('button', { name: EXPERIENCE.message.cta }))
      await expectCelebration('family')

      await user.click(screen.getByRole('button', { name: EXPERIENCE.celebration.change }))
      expect(
        await screen.findByRole('heading', { level: 1, name: EXPERIENCE.select.title }, WAIT),
      ).toBeInTheDocument()
      expect(screen.getByRole('button', { name: cardName(family) })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
    },
    TEST_TIMEOUT,
  )

  it(
    'replays the experience from the celebration and clears the previous selection',
    async () => {
      const user = userEvent.setup()
      await openSelection(user)

      const visitor = optionById('visitor')
      await user.click(screen.getByRole('button', { name: cardName(visitor) }))
      await screen.findByRole('heading', { level: 1, name: GREETINGS.visitor.title }, WAIT)

      await user.click(screen.getByRole('button', { name: EXPERIENCE.message.cta }))
      await expectCelebration('visitor')

      await user.click(screen.getByRole('button', { name: EXPERIENCE.celebration.replay }))

      // Back at the welcome screen
      expect(
        await screen.findByRole('button', { name: EXPERIENCE.welcome.cta }, WAIT),
      ).toBeInTheDocument()
      expect(screen.getByText(EXPERIENCE.welcome.supporting)).toBeInTheDocument()

      // A fresh run starts with nothing selected
      await user.click(screen.getByRole('button', { name: EXPERIENCE.welcome.cta }))
      await screen.findByRole('heading', { level: 1, name: EXPERIENCE.select.title }, WAIT)
      expect(screen.getByRole('button', { name: cardName(visitor) })).toHaveAttribute(
        'aria-pressed',
        'false',
      )
    },
    TEST_TIMEOUT,
  )
})
