import { useMemo, useReducer } from 'react'
import { DEFAULT_GREETING_ID, getGreeting } from '../config/messages'
import type { FlowAction, FlowState, GreetingId, GreetingMessage, RelationshipId } from '../types/greeting'

export const INITIAL_FLOW_STATE: FlowState = {
  stage: 'welcome',
  selectedId: null,
}

/**
 * Pure state machine for the four stages.
 *
 * welcome --START--> select --SELECT(id)/SKIP--> message --CELEBRATE--> celebration
 *   ^                  ^                            |                      |
 *   +------ REPLAY ----+------- CHANGE_SELECTION ---+----------------------+
 */
export function flowReducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case 'START':
      return { stage: 'select', selectedId: null }

    case 'SELECT':
      return { stage: 'message', selectedId: action.id }

    case 'SKIP':
      return { stage: 'message', selectedId: DEFAULT_GREETING_ID }

    case 'CELEBRATE':
      // Defensive: if a selection was somehow lost, fall back to the universal wish.
      return {
        stage: 'celebration',
        selectedId: state.selectedId ?? DEFAULT_GREETING_ID,
      }

    case 'CHANGE_SELECTION':
      return { stage: 'select', selectedId: state.selectedId }

    case 'REPLAY':
      return { ...INITIAL_FLOW_STATE }

    default:
      return state
  }
}

export interface GreetingFlowActions {
  start: () => void
  select: (id: RelationshipId) => void
  skip: () => void
  celebrate: () => void
  changeSelection: () => void
  replay: () => void
}

export interface GreetingFlow {
  stage: FlowState['stage']
  selectedId: GreetingId | null
  greeting: GreetingMessage
  actions: GreetingFlowActions
}

export function useGreetingFlow(): GreetingFlow {
  const [state, dispatch] = useReducer(flowReducer, INITIAL_FLOW_STATE)

  const actions = useMemo<GreetingFlowActions>(
    () => ({
      start: () => dispatch({ type: 'START' }),
      select: (id) => dispatch({ type: 'SELECT', id }),
      skip: () => dispatch({ type: 'SKIP' }),
      celebrate: () => dispatch({ type: 'CELEBRATE' }),
      changeSelection: () => dispatch({ type: 'CHANGE_SELECTION' }),
      replay: () => dispatch({ type: 'REPLAY' }),
    }),
    [],
  )

  return {
    stage: state.stage,
    selectedId: state.selectedId,
    greeting: getGreeting(state.selectedId),
    actions,
  }
}
