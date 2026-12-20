import { AnimatePresence, MotionConfig, useReducedMotion } from 'framer-motion'
import { useEffect } from 'react'
import { FireworksCanvas } from './components/effects/FireworksCanvas'
import type { FireworkMode } from './components/effects/fireworkEngine'
import { ExperienceShell } from './components/layout/ExperienceShell'
import { CelebrationStage } from './components/stages/CelebrationStage'
import { MessageStage } from './components/stages/MessageStage'
import { RelationshipStage } from './components/stages/RelationshipStage'
import { WelcomeStage } from './components/stages/WelcomeStage'
import { useAmbientSound } from './hooks/useAmbientSound'
import { useGreetingFlow } from './hooks/useGreetingFlow'

export default function App() {
  const { stage, selectedId, greeting, actions } = useGreetingFlow()
  const sound = useAmbientSound()
  const reduceMotion = Boolean(useReducedMotion())

  // Every new chapter starts at the top of the viewport.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [stage])

  const fireworkMode: FireworkMode =
    stage === 'celebration' ? 'finale' : stage === 'welcome' ? 'ambient' : 'calm'

  return (
    <MotionConfig reducedMotion="user">
      <ExperienceShell
        sound={sound}
        backdrop={reduceMotion ? null : <FireworksCanvas mode={fireworkMode} />}
      >
        <AnimatePresence mode="wait" initial={false}>
          {stage === 'welcome' && <WelcomeStage key="welcome" onContinue={actions.start} />}

          {stage === 'select' && (
            <RelationshipStage
              key="select"
              selectedId={selectedId}
              onSelect={actions.select}
              onSkip={actions.skip}
            />
          )}

          {stage === 'message' && (
            <MessageStage
              key={`message-${greeting.id}`}
              greeting={greeting}
              onCelebrate={actions.celebrate}
              onChange={actions.changeSelection}
            />
          )}

          {stage === 'celebration' && (
            <CelebrationStage
              key="celebration"
              greeting={greeting}
              onReplay={actions.replay}
              onChange={actions.changeSelection}
            />
          )}
        </AnimatePresence>
      </ExperienceShell>
    </MotionConfig>
  )
}
