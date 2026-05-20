export const ANALYSIS_ISSUE_KIND = {
  unreachableState: 'unreachable_state',
  deadEndNoRecovery: 'dead_end_no_recovery',
  transitionMissingTarget: 'transition_missing_target',
} as const

export type AnalysisIssueKind =
  (typeof ANALYSIS_ISSUE_KIND)[keyof typeof ANALYSIS_ISSUE_KIND]

export const ANALYSIS_COPY = {
  panelTitle: 'Flow analysis',
  panelSubtitle: 'Gaps detected before you wire up screens.',
  allClear: 'No issues detected for this flow.',
  unreachableTitle: 'Unreachable states',
  deadEndTitle: 'Dead ends without recovery',
  missingTargetTitle: 'Transitions with no target screen',
  markTerminalHint: 'Mark intentional endpoints with “Terminal state”.',
} as const
