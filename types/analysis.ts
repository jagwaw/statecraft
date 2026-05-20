import type { AnalysisIssueKind } from '~/constants/analysis'

export interface AnalysisIssue {
  kind: AnalysisIssueKind
  message: string
  stateId?: string
  transitionId?: string
}

export interface FlowAnalysis {
  issues: AnalysisIssue[]
  unreachableStateIds: string[]
  deadEndStateIds: string[]
  transitionsMissingTarget: string[]
}
