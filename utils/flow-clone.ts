import { toRaw } from 'vue'
import type { FlowDefinition, FlowSnapshot } from '~/types/flow'

/** Deep-clone plain flow data (safe for Vue reactive proxies and SSR). */
export function cloneFlowDefinition(source: FlowSnapshot): FlowDefinition {
  const raw = toRaw(source)
  return JSON.parse(JSON.stringify(raw)) as FlowDefinition
}
