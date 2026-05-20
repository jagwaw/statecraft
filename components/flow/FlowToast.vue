<template>
  <Teleport to="body">
    <div
      class="pointer-events-none fixed right-4 top-4 z-50 flex justify-end sm:right-6 sm:top-6"
      aria-live="polite"
      aria-atomic="true"
    >
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="-translate-y-2 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="translate-y-0 opacity-100"
        leave-to-class="-translate-y-2 opacity-0"
      >
        <div
          v-if="message"
          class="pointer-events-auto flex w-full max-w-sm items-center gap-2 rounded-lg border px-3 py-2 text-sm shadow-lg shadow-black/40"
          :class="toastClass"
          role="status"
        >
          <span class="min-w-0 flex-1 leading-tight">
            {{ message.text }}
          </span>
          <button
            type="button"
            class="flex size-6 shrink-0 items-center justify-center rounded opacity-70 hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            :aria-label="TOAST_COPY.dismiss"
            @click="clearMessage()"
          >
            <span
              class="text-base leading-none"
              aria-hidden="true"
            >×</span>
          </button>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { TOAST_COPY } from '~/constants/ui'
import type { FlowStoreMessage } from '~/composables/useFlowStore'

const { message, clearMessage } = useFlowStore()

const toastClass = computed(() => {
  if (!message.value) {
    return ''
  }
  const map = {
    info: 'border-slate-600 bg-slate-900 text-slate-200',
    success: 'border-emerald-700 bg-emerald-950 text-emerald-100',
    error: 'border-red-700 bg-red-950 text-red-100',
    warning: 'border-amber-700 bg-amber-950 text-amber-100',
  }
  return map[message.value.kind]
})

/** Auto-dismiss duration per toast kind (ms). */
const AUTO_DISMISS_MS: Record<FlowStoreMessage['kind'], number> = {
  success: 4000,
  info: 5000,
  warning: 6000,
  error: 8000,
}

let dismissTimer: ReturnType<typeof setTimeout> | undefined

watch(message, (next) => {
  if (dismissTimer) {
    clearTimeout(dismissTimer)
    dismissTimer = undefined
  }
  if (!next) {
    return
  }
  const duration = AUTO_DISMISS_MS[next.kind]
  dismissTimer = setTimeout(() => {
    clearMessage()
  }, duration)
})

onUnmounted(() => {
  if (dismissTimer) {
    clearTimeout(dismissTimer)
  }
})
</script>
