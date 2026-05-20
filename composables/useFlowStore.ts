import { FLOW_STORAGE_KEY } from '~/constants/storage'
import { FLOW_STORE_COPY } from '~/constants/ui'
import type { ExampleFlowId } from '~/constants/examples'
import type { FlowDefinition, FlowParseResult } from '~/types/flow'
import { loadExampleFlow } from '~/utils/flow-examples'
import {
  parseFlowDefinition,
  parseFlowDocument,
  parseFlowJson,
  serializeFlow,
  validateFlowDefinition,
} from '~/utils/flow-parse'

export type FlowStoreStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface FlowStoreMessage {
  kind: 'info' | 'success' | 'error' | 'warning'
  text: string
}

const defaultFlow = (): FlowDefinition => loadExampleFlow('checkout')

export function useFlowStore() {
  const flow = useState<FlowDefinition>('flow-store:flow', defaultFlow)
  const status = useState<FlowStoreStatus>('flow-store:status', () => 'idle')
  const message = useState<FlowStoreMessage | null>('flow-store:message', () => null)

  function setMessage(kind: FlowStoreMessage['kind'], text: string) {
    message.value = { kind, text }
  }

  function clearMessage() {
    message.value = null
  }

  function replaceFlow(next: FlowDefinition) {
    flow.value = next
    status.value = 'ready'
  }

  function applyParseResult(result: FlowParseResult): boolean {
    if (!result.ok) {
      status.value = 'error'
      setMessage('error', `${FLOW_STORE_COPY.parseError} ${result.errors.join(' ')}`)
      return false
    }
    replaceFlow(result.flow)
    setMessage('success', FLOW_STORE_COPY.loadSuccess)
    return true
  }

  function loadFromJson(json: string): boolean {
    status.value = 'loading'
    return applyParseResult(parseFlowJson(json))
  }

  function loadFromObject(raw: unknown): boolean {
    status.value = 'loading'
    return applyParseResult(parseFlowDefinition(raw))
  }

  function saveToLocalStorage(): boolean {
    if (!import.meta.client) {
      return false
    }
    try {
      localStorage.setItem(FLOW_STORAGE_KEY, serializeFlow(flow.value))
      setMessage('success', FLOW_STORE_COPY.saveSuccess)
      return true
    } catch {
      status.value = 'error'
      setMessage('error', 'Could not save to browser storage.')
      return false
    }
  }

  function loadFromLocalStorage(): boolean {
    if (!import.meta.client) {
      return false
    }
    status.value = 'loading'
    const stored = localStorage.getItem(FLOW_STORAGE_KEY)
    if (!stored) {
      replaceFlow(defaultFlow())
      setMessage('info', FLOW_STORE_COPY.loadEmpty)
      return false
    }
    return applyParseResult(parseFlowJson(stored))
  }

  function resetToExample(): void {
    replaceFlow(defaultFlow())
    setMessage('info', FLOW_STORE_COPY.loadEmpty)
  }

  function loadExample(id: ExampleFlowId): void {
    replaceFlow(loadExampleFlow(id))
    setMessage('success', FLOW_STORE_COPY.exampleLoaded)
  }

  function exportJson(): string {
    return serializeFlow(flow.value)
  }

  function commitFlow(candidate: FlowDefinition): boolean {
    const result = validateFlowDefinition(candidate)
    if (!result.ok) {
      status.value = 'error'
      setMessage('error', result.errors.join(' '))
      return false
    }
    replaceFlow(result.flow)
    setMessage('success', FLOW_STORE_COPY.applySuccess)
    return true
  }

  function hydrate(): void {
    if (!import.meta.client) {
      status.value = 'ready'
      return
    }
    loadFromLocalStorage()
  }

  return {
    flow: readonly(flow),
    status: readonly(status),
    message: readonly(message),
    setMessage,
    clearMessage,
    loadFromJson,
    loadFromObject,
    saveToLocalStorage,
    loadFromLocalStorage,
    resetToExample,
    exportJson,
    commitFlow,
    loadExample,
    hydrate,
  }
}
