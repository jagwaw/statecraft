import { PREVIEW_COPY } from '~/constants/preview'
import type { FlowSnapshot, Transition } from '~/types/flow'
import type { PreviewHistoryEntry, PreviewSendResult } from '~/types/preview'
import {
  buildInitialHistory,
  getStateById,
  getTransitionsFrom,
  sendTransition,
} from '~/utils/flow-preview'

export function useFlowPreview(flowSource: Ref<FlowSnapshot>) {
  const currentStateId = ref(flowSource.value.initialStateId)
  const history = ref<PreviewHistoryEntry[]>(buildInitialHistory(flowSource.value))
  const lastError = ref<string | null>(null)

  const currentState = computed(() => getStateById(flowSource.value, currentStateId.value) ?? null)

  const availableTransitions = computed(() =>
    getTransitionsFrom(flowSource.value, currentStateId.value),
  )

  const isTerminal = computed(() => {
    const state = currentState.value
    return state?.isTerminal === true || availableTransitions.value.length === 0
  })

  function resetPreview() {
    currentStateId.value = flowSource.value.initialStateId
    history.value = buildInitialHistory(flowSource.value)
    lastError.value = null
  }

  watch(flowSource, () => {
    resetPreview()
  }, { deep: true })

  function applyTransition(result: Extract<PreviewSendResult, { ok: true }>) {
    currentStateId.value = result.nextStateId
    history.value = [
      ...history.value,
      {
        stateId: result.nextStateId,
        transitionId: result.transition.id,
        transitionLabel: result.transition.label,
      },
    ]
    lastError.value = null
  }

  function send(transitionId: string): boolean {
    const result = sendTransition(flowSource.value, currentStateId.value, transitionId)
    if (!result.ok) {
      lastError.value =
        result.code === 'illegal_transition' ? PREVIEW_COPY.illegalError : result.message
      return false
    }
    applyTransition(result)
    return true
  }

  function isAvailable(transition: Transition): boolean {
    return transition.from === currentStateId.value
  }

  return {
    currentStateId: readonly(currentStateId),
    currentState,
    availableTransitions,
    history: readonly(history),
    lastError: readonly(lastError),
    isTerminal,
    resetPreview,
    send,
    isAvailable,
  }
}
