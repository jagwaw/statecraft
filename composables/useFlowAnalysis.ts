import { analyzeFlow } from '~/utils/flow-analyze'

export function useFlowAnalysis() {
  const { flow } = useFlowStore()

  const analysis = computed(() => analyzeFlow(flow.value))

  const hasIssues = computed(() => analysis.value.issues.length > 0)

  return {
    analysis,
    hasIssues,
  }
}
