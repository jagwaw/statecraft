/** A single screen/node in a flow diagram. */
export interface State {
  id: string
  /** Display name in editor and export. */
  label: string
  /** Placeholder copy for the preview panel. */
  screenTitle: string
  screenDescription?: string
  /** Intentional dead end (e.g. success screen); excluded from recovery warnings. */
  isTerminal?: boolean
}

/** Directed edge: user action from one state to another. */
export interface Transition {
  id: string
  from: string
  to: string
  /** Action label (button text, event name). */
  label: string
}

/** Complete flow model — states and transitions with metadata. */
export interface FlowDefinition {
  id: string
  name: string
  description?: string
  version: number
  initialStateId: string
  states: State[]
  transitions: Transition[]
}

/** Read-only-friendly shape for analysis and cloning from store snapshots. */
export interface FlowSnapshot {
  id: string
  name: string
  description?: string
  version: number
  initialStateId: string
  states: readonly State[]
  transitions: readonly Transition[]
}

/** Serialized document envelope for JSON import/export. */
export interface FlowDocument {
  schemaVersion: 1
  flow: FlowDefinition
  exportedAt?: string
}

export type FlowParseResult =
  | { ok: true; flow: FlowDefinition }
  | { ok: false; errors: string[] }
