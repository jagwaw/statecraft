<template>
  <section
    class="rounded-xl border border-slate-800 bg-slate-900/50 p-5"
    aria-labelledby="preview-heading"
    @keydown="onPanelKeydown"
  >
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2
          id="preview-heading"
          class="text-lg font-medium"
        >
          {{ PREVIEW_COPY.panelTitle }}
        </h2>
        <p class="mt-1 text-sm text-slate-400">
          {{ PREVIEW_COPY.panelSubtitle }}
        </p>
      </div>
      <button
        type="button"
        class="rounded-lg border border-slate-700 px-3 py-1.5 text-xs hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
        @click="resetPreview()"
      >
        {{ PREVIEW_COPY.reset }}
      </button>
    </div>

    <p class="mt-3 text-xs text-slate-500">
      {{ PREVIEW_COPY.keyboardHint }}
    </p>

    <div
      v-if="!currentState"
      class="mt-6 rounded-lg border border-slate-800 bg-slate-950/60 px-4 py-8 text-center text-sm text-slate-500"
      role="status"
    >
      {{ PREVIEW_COPY.emptyFlow }}
    </div>

    <template v-else>
      <article
        class="mt-6 rounded-lg border border-emerald-900/50 bg-emerald-950/20 p-5"
        aria-live="polite"
      >
        <p class="text-xs uppercase tracking-wider text-emerald-500/80">
          {{ PREVIEW_COPY.currentState }}
        </p>
        <h3 class="mt-1 text-xl font-semibold">
          {{ currentState.screenTitle }}
        </h3>
        <p
          v-if="currentState.screenDescription"
          class="mt-2 text-sm text-slate-300"
        >
          {{ currentState.screenDescription }}
        </p>
        <p class="mt-3 font-mono text-xs text-slate-500">
          {{ currentState.id }}
        </p>
      </article>

      <div
        v-if="lastError"
        class="mt-4 rounded-lg border border-red-800/60 bg-red-950/30 px-4 py-3 text-sm text-red-200"
        role="alert"
      >
        {{ lastError }}
      </div>

      <div class="mt-6">
        <h3 class="text-sm font-medium text-slate-300">
          {{ PREVIEW_COPY.history }}
        </h3>
        <ol class="mt-2 flex flex-wrap gap-2 text-xs">
          <li
            v-for="(entry, index) in history"
            :key="`${entry.stateId}-${index}`"
            class="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-slate-400"
          >
            <span v-if="entry.transitionLabel && index > 0" class="text-slate-600">→ </span>
            {{ entry.stateId }}
          </li>
        </ol>
        <p
          v-if="history.length <= 1"
          class="mt-2 text-xs text-slate-500"
        >
          {{ PREVIEW_COPY.historyEmpty }}
        </p>
      </div>

      <div class="mt-6">
        <h3 class="text-sm font-medium text-slate-300">
          {{ PREVIEW_COPY.actions }}
        </h3>
        <p
          v-if="isTerminal"
          class="mt-2 text-sm text-slate-500"
          role="status"
        >
          {{ PREVIEW_COPY.terminalNote }}
        </p>
        <div
          v-else
          ref="actionsRef"
          class="mt-3 flex flex-wrap gap-2"
          role="toolbar"
          :aria-label="PREVIEW_COPY.actions"
        >
          <button
            v-for="(transition, index) in flow.transitions"
            :key="transition.id"
            :ref="(el) => setActionRef(el, index)"
            type="button"
            class="rounded-lg px-3 py-2 text-sm focus:outline-none focus-visible:ring-2"
            :class="buttonClass(transition)"
            :aria-disabled="!isAvailable(transition)"
            @click="onTransitionClick(transition)"
          >
            <span
              v-if="isAvailable(transition) && availableIndex(transition) < 9"
              class="mr-1.5 font-mono text-xs opacity-70"
            >{{ availableIndex(transition) + 1 }}</span>
            {{ transition.label }}
          </button>
        </div>
        <p class="mt-2 text-xs text-slate-500">
          {{ PREVIEW_COPY.illegalHint }}
        </p>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { PREVIEW_COPY } from '~/constants/preview'
import type { FlowSnapshot, Transition } from '~/types/flow'

const props = defineProps<{
  flow: FlowSnapshot
}>()

const flowRef = toRef(props, 'flow')
const {
  currentState,
  history,
  lastError,
  isTerminal,
  resetPreview,
  send,
  isAvailable,
} = useFlowPreview(flowRef)

const actionsRef = ref<HTMLElement | null>(null)
const actionButtonRefs = ref<(HTMLButtonElement | null)[]>([])

function setActionRef(el: Element | ComponentPublicInstance | null, index: number) {
  const node = el instanceof HTMLButtonElement ? el : null
  actionButtonRefs.value[index] = node
}

function availableIndex(transition: Transition): number {
  return props.flow.transitions
    .filter((t) => isAvailable(t))
    .findIndex((t) => t.id === transition.id)
}

function enabledButtons(): HTMLButtonElement[] {
  return actionButtonRefs.value.filter((btn, index): btn is HTMLButtonElement => {
    if (btn === null) {
      return false
    }
    const transition = props.flow.transitions[index]
    return transition !== undefined && isAvailable(transition)
  })
}

function buttonClass(transition: Transition): string {
  if (isAvailable(transition)) {
    return 'border border-emerald-700 bg-emerald-900/40 text-emerald-100 hover:bg-emerald-900/60 focus-visible:ring-emerald-500'
  }
  return 'border border-slate-800 bg-slate-900/40 text-slate-600 opacity-70 focus-visible:ring-slate-600'
}

function onTransitionClick(transition: Transition) {
  send(transition.id)
}

function focusEnabledAt(index: number) {
  const buttons = enabledButtons()
  if (buttons.length === 0) {
    return
  }
  const wrapped = ((index % buttons.length) + buttons.length) % buttons.length
  buttons[wrapped]?.focus()
}

function onPanelKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  const inToolbar = actionsRef.value?.contains(target) ?? false
  if (!inToolbar && target?.tagName !== 'BUTTON') {
    return
  }

  const buttons = enabledButtons()
  if (buttons.length === 0) {
    return
  }

  const currentIndex = buttons.findIndex((btn) => btn === document.activeElement)

  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    event.preventDefault()
    focusEnabledAt(currentIndex + 1)
    return
  }

  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    event.preventDefault()
    focusEnabledAt(currentIndex - 1)
    return
  }

  const digit = Number.parseInt(event.key, 10)
  if (digit >= 1 && digit <= 9) {
    const available = props.flow.transitions.filter((t) => isAvailable(t))
    const transition = available[digit - 1]
    if (transition) {
      event.preventDefault()
      send(transition.id)
    }
  }
}
</script>
