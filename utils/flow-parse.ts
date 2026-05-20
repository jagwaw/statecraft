import type {
  FlowDefinition,
  FlowDocument,
  FlowParseResult,
  State,
  Transition,
} from '~/types/flow'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function parseState(raw: unknown, index: number): State | null {
  if (!isRecord(raw)) {
    return null
  }
  const id = raw.id
  const label = raw.label
  const screenTitle = raw.screenTitle
  if (!isNonEmptyString(id) || !isNonEmptyString(label) || !isNonEmptyString(screenTitle)) {
    return null
  }
  const screenDescription = raw.screenDescription
  const isTerminal = raw.isTerminal
  return {
    id: id.trim(),
    label: label.trim(),
    screenTitle: screenTitle.trim(),
    ...(typeof screenDescription === 'string' && screenDescription.trim()
      ? { screenDescription: screenDescription.trim() }
      : {}),
    ...(isTerminal === true ? { isTerminal: true } : {}),
  }
}

function parseTransition(raw: unknown): Transition | null {
  if (!isRecord(raw)) {
    return null
  }
  const id = raw.id
  const from = raw.from
  const to = raw.to
  const label = raw.label
  if (
    !isNonEmptyString(id) ||
    !isNonEmptyString(from) ||
    !isNonEmptyString(to) ||
    !isNonEmptyString(label)
  ) {
    return null
  }
  return {
    id: id.trim(),
    from: from.trim(),
    to: to.trim(),
    label: label.trim(),
  }
}

function validateFlow(flow: FlowDefinition): string[] {
  const errors: string[] = []
  const stateIds = new Set(flow.states.map((s) => s.id))

  if (flow.states.length === 0) {
    errors.push('Flow must have at least one state.')
  }

  if (!stateIds.has(flow.initialStateId)) {
    errors.push(`Initial state "${flow.initialStateId}" does not exist.`)
  }

  const duplicateStateIds = flow.states
    .map((s) => s.id)
    .filter((id, i, arr) => arr.indexOf(id) !== i)
  if (duplicateStateIds.length > 0) {
    errors.push(`Duplicate state ids: ${[...new Set(duplicateStateIds)].join(', ')}.`)
  }

  const transitionIds = flow.transitions.map((t) => t.id)
  const duplicateTransitionIds = transitionIds.filter(
    (id, i) => transitionIds.indexOf(id) !== i,
  )
  if (duplicateTransitionIds.length > 0) {
    errors.push(
      `Duplicate transition ids: ${[...new Set(duplicateTransitionIds)].join(', ')}.`,
    )
  }

  for (const transition of flow.transitions) {
    if (!stateIds.has(transition.from)) {
      errors.push(`Transition "${transition.id}" references unknown from state "${transition.from}".`)
    }
    if (!stateIds.has(transition.to)) {
      errors.push(`Transition "${transition.id}" references unknown to state "${transition.to}".`)
    }
  }

  return errors
}

export function validateFlowDefinition(flow: FlowDefinition): FlowParseResult {
  const errors = validateFlow(flow)
  if (errors.length > 0) {
    return { ok: false, errors }
  }
  return { ok: true, flow }
}

export function parseFlowDefinition(raw: unknown): FlowParseResult {
  if (!isRecord(raw)) {
    return { ok: false, errors: ['Root value must be an object.'] }
  }

  const id = raw.id
  const name = raw.name
  const version = raw.version
  const initialStateId = raw.initialStateId
  const statesRaw = raw.states
  const transitionsRaw = raw.transitions

  if (!isNonEmptyString(id) || !isNonEmptyString(name) || !isNonEmptyString(initialStateId)) {
    return { ok: false, errors: ['Flow requires id, name, and initialStateId.'] }
  }

  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { ok: false, errors: ['Flow version must be a positive integer.'] }
  }

  if (!Array.isArray(statesRaw) || !Array.isArray(transitionsRaw)) {
    return { ok: false, errors: ['states and transitions must be arrays.'] }
  }

  const states = statesRaw
    .map((s, i) => parseState(s, i))
    .filter((s): s is State => s !== null)

  if (states.length !== statesRaw.length) {
    return { ok: false, errors: ['One or more states are invalid.'] }
  }

  const transitions = transitionsRaw
    .map((t) => parseTransition(t))
    .filter((t): t is Transition => t !== null)

  if (transitions.length !== transitionsRaw.length) {
    return { ok: false, errors: ['One or more transitions are invalid.'] }
  }

  const description = raw.description
  const flow: FlowDefinition = {
    id: id.trim(),
    name: name.trim(),
    version,
    initialStateId: initialStateId.trim(),
    states,
    transitions,
    ...(typeof description === 'string' && description.trim()
      ? { description: description.trim() }
      : {}),
  }

  const errors = validateFlow(flow)
  if (errors.length > 0) {
    return { ok: false, errors }
  }

  return { ok: true, flow }
}

export function parseFlowDocument(raw: unknown): FlowParseResult {
  if (!isRecord(raw)) {
    return { ok: false, errors: ['Document root must be an object.'] }
  }

  if (raw.schemaVersion !== 1) {
    return { ok: false, errors: ['Unsupported or missing schemaVersion (expected 1).'] }
  }

  return parseFlowDefinition(raw.flow)
}

export function toFlowDocument(flow: FlowDefinition): FlowDocument {
  return {
    schemaVersion: 1,
    flow,
    exportedAt: new Date().toISOString(),
  }
}

export function serializeFlow(flow: FlowDefinition): string {
  return JSON.stringify(toFlowDocument(flow), null, 2)
}

export function parseFlowJson(json: string): FlowParseResult {
  try {
    const raw: unknown = JSON.parse(json)
    return parseFlowDocument(raw)
  } catch {
    return { ok: false, errors: ['JSON parse failed.'] }
  }
}
