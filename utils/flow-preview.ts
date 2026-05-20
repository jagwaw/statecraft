import type { FlowSnapshot, State, Transition } from '~/types/flow'
import type { PreviewHistoryEntry, PreviewSendResult } from '~/types/preview'

export function getStateById(flow: FlowSnapshot, stateId: string): State | undefined {
  return flow.states.find((s) => s.id === stateId)
}

export function getTransitionsFrom(flow: FlowSnapshot, stateId: string): Transition[] {
  return flow.transitions.filter((t) => t.from === stateId)
}

export function getTransitionById(flow: FlowSnapshot, transitionId: string): Transition | undefined {
  return flow.transitions.find((t) => t.id === transitionId)
}

export function canSendTransition(flow: FlowSnapshot, currentStateId: string, transitionId: string): boolean {
  const transition = getTransitionById(flow, transitionId)
  if (!transition) {
    return false
  }
  if (transition.from !== currentStateId) {
    return false
  }
  return getStateById(flow, transition.to) !== undefined
}

export function sendTransition(
  flow: FlowSnapshot,
  currentStateId: string,
  transitionId: string,
): PreviewSendResult {
  const transition = getTransitionById(flow, transitionId)
  if (!transition) {
    return {
      ok: false,
      code: 'unknown_transition',
      message: `Unknown transition "${transitionId}".`,
    }
  }
  if (transition.from !== currentStateId) {
    return {
      ok: false,
      code: 'illegal_transition',
      message: `Transition "${transition.label}" is not allowed from the current state.`,
    }
  }
  const target = getStateById(flow, transition.to)
  if (!target) {
    return {
      ok: false,
      code: 'invalid_target',
      message: `Transition "${transition.label}" targets missing state "${transition.to}".`,
    }
  }
  return {
    ok: true,
    nextStateId: target.id,
    transition,
  }
}

export function buildInitialHistory(flow: FlowSnapshot): PreviewHistoryEntry[] {
  return [{ stateId: flow.initialStateId }]
}
