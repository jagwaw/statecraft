import { ANALYSIS_ISSUE_KIND } from '~/constants/analysis'
import type { FlowAnalysis, AnalysisIssue } from '~/types/analysis'
import type { FlowSnapshot } from '~/types/flow'

function buildStateMap(flow: FlowSnapshot): Map<string, FlowSnapshot['states'][number]> {
  return new Map(flow.states.map((state) => [state.id, state]))
}

function collectReachable(flow: FlowSnapshot, stateById: Map<string, FlowSnapshot['states'][number]>): Set<string> {
  const reachable = new Set<string>()
  if (!stateById.has(flow.initialStateId)) {
    return reachable
  }

  const queue = [flow.initialStateId]
  while (queue.length > 0) {
    const current = queue.shift()
    if (current === undefined || reachable.has(current)) {
      continue
    }
    reachable.add(current)
    for (const transition of flow.transitions) {
      if (transition.from === current && stateById.has(transition.to) && !reachable.has(transition.to)) {
        queue.push(transition.to)
      }
    }
  }

  return reachable
}

function countOutgoing(flow: FlowSnapshot, stateById: Map<string, FlowSnapshot['states'][number]>): Map<string, number> {
  const counts = new Map<string, number>()
  for (const state of flow.states) {
    counts.set(state.id, 0)
  }
  for (const transition of flow.transitions) {
    if (stateById.has(transition.from)) {
      counts.set(transition.from, (counts.get(transition.from) ?? 0) + 1)
    }
  }
  return counts
}

export function analyzeFlow(flow: FlowSnapshot): FlowAnalysis {
  const issues: AnalysisIssue[] = []
  const stateById = buildStateMap(flow)
  const reachable = collectReachable(flow, stateById)
  const outgoing = countOutgoing(flow, stateById)

  const unreachableStateIds: string[] = []
  for (const state of flow.states) {
    if (!reachable.has(state.id)) {
      unreachableStateIds.push(state.id)
      issues.push({
        kind: ANALYSIS_ISSUE_KIND.unreachableState,
        stateId: state.id,
        message: `State "${state.label}" (${state.id}) cannot be reached from the initial state.`,
      })
    }
  }

  const deadEndStateIds: string[] = []
  for (const state of flow.states) {
    const outCount = outgoing.get(state.id) ?? 0
    if (outCount === 0 && state.isTerminal !== true) {
      deadEndStateIds.push(state.id)
      issues.push({
        kind: ANALYSIS_ISSUE_KIND.deadEndNoRecovery,
        stateId: state.id,
        message: `State "${state.label}" (${state.id}) has no outgoing transitions and is not marked terminal.`,
      })
    }
  }

  const transitionsMissingTarget: string[] = []
  for (const transition of flow.transitions) {
    const target = stateById.get(transition.to)
    const missingTarget = target === undefined
    const missingScreen = target !== undefined && target.screenTitle.trim().length === 0

    if (missingTarget || missingScreen) {
      transitionsMissingTarget.push(transition.id)
      const detail = missingTarget
        ? `target state "${transition.to}" does not exist`
        : `target state "${transition.to}" has no screen title`
      issues.push({
        kind: ANALYSIS_ISSUE_KIND.transitionMissingTarget,
        transitionId: transition.id,
        message: `Transition "${transition.label}" (${transition.id}): ${detail}.`,
      })
    }
  }

  return {
    issues,
    unreachableStateIds,
    deadEndStateIds,
    transitionsMissingTarget,
  }
}
