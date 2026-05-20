import type { State, Transition } from '~/types/flow'

export type PreviewErrorCode = 'illegal_transition' | 'unknown_transition' | 'invalid_target'

export interface PreviewHistoryEntry {
  stateId: string
  transitionId?: string
  transitionLabel?: string
}

export interface PreviewTransitionResult {
  ok: true
  nextStateId: string
  transition: Transition
}

export interface PreviewTransitionFailure {
  ok: false
  code: PreviewErrorCode
  message: string
}

export type PreviewSendResult = PreviewTransitionResult | PreviewTransitionFailure

export interface PreviewContext {
  currentState: State | null
  currentStateId: string
  availableTransitions: Transition[]
  history: PreviewHistoryEntry[]
}
