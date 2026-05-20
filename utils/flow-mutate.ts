import type { FlowDefinition, State, Transition } from '~/types/flow'

export function slugifyId(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
}

export function uniqueStateId(flow: FlowDefinition, base: string): string {
  const root = slugifyId(base) || 'state'
  let candidate = root
  let index = 2
  const ids = new Set(flow.states.map((s) => s.id))
  while (ids.has(candidate)) {
    candidate = `${root}_${index}`
    index += 1
  }
  return candidate
}

export function uniqueTransitionId(flow: FlowDefinition, from: string, to: string): string {
  const root = `t_${slugifyId(from)}_${slugifyId(to)}` || 'transition'
  let candidate = root
  let index = 2
  const ids = new Set(flow.transitions.map((t) => t.id))
  while (ids.has(candidate)) {
    candidate = `${root}_${index}`
    index += 1
  }
  return candidate
}

export function createState(flow: FlowDefinition, partial?: Partial<State>): State {
  const label = partial?.label ?? 'New state'
  const id = partial?.id ?? uniqueStateId(flow, label)
  return {
    id,
    label,
    screenTitle: partial?.screenTitle ?? label,
    ...(partial?.screenDescription ? { screenDescription: partial.screenDescription } : {}),
    ...(partial?.isTerminal === true ? { isTerminal: true } : {}),
  }
}

export function createTransition(
  flow: FlowDefinition,
  partial: Pick<Transition, 'from' | 'to'> & Partial<Transition>,
): Transition {
  const from = partial.from
  const to = partial.to
  return {
    id: partial.id ?? uniqueTransitionId(flow, from, to),
    from,
    to,
    label: partial.label ?? 'New action',
  }
}

export function removeState(flow: FlowDefinition, stateId: string): FlowDefinition {
  return {
    ...flow,
    states: flow.states.filter((s) => s.id !== stateId),
    transitions: flow.transitions.filter((t) => t.from !== stateId && t.to !== stateId),
    initialStateId: flow.initialStateId === stateId ? '' : flow.initialStateId,
  }
}

export function removeTransition(flow: FlowDefinition, transitionId: string): FlowDefinition {
  return {
    ...flow,
    transitions: flow.transitions.filter((t) => t.id !== transitionId),
  }
}
