import type { FlowSnapshot } from '~/types/flow'

function escapeLabel(value: string): string {
  return value.replace(/"/g, '\\"')
}

export function exportFlowMermaid(flow: FlowSnapshot): string {
  const lines: string[] = ['stateDiagram-v2', `  [*] --> ${flow.initialStateId}`]

  for (const transition of flow.transitions) {
    const label = escapeLabel(transition.label)
    lines.push(`  ${transition.from} --> ${transition.to}: ${label}`)
  }

  for (const state of flow.states) {
    if (state.isTerminal === true) {
      lines.push(`  ${state.id} --> [*]`)
    }
  }

  return lines.join('\n')
}
