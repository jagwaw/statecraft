<template>
  <div class="space-y-6">
    <section class="rounded-xl border border-slate-800 bg-slate-900/30 p-4">
      <h2 class="text-sm font-semibold uppercase tracking-wider text-slate-400">
        {{ EDITOR_COPY.sectionFlow }}
      </h2>
      <div class="mt-4 grid gap-4 sm:grid-cols-2">
        <label class="block text-sm">
          <span class="text-slate-400">{{ EDITOR_COPY.flowName }}</span>
          <input
            v-model="draft.name"
            type="text"
            class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          >
        </label>
        <label class="block text-sm">
          <span class="text-slate-400">{{ EDITOR_COPY.initialState }}</span>
          <select
            v-model="draft.initialStateId"
            class="select-field mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          >
            <option
              v-if="!draft.initialStateId"
              disabled
              value=""
            >
              {{ EDITOR_COPY.selectState }}
            </option>
            <option
              v-for="state in draft.states"
              :key="state.id"
              :value="state.id"
            >
              {{ state.label }} ({{ state.id }})
            </option>
          </select>
        </label>
        <label class="col-span-full block text-sm">
          <span class="text-slate-400">{{ EDITOR_COPY.flowDescription }}</span>
          <textarea
            v-model="draftDescription"
            rows="2"
            class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </label>
      </div>
    </section>

    <section class="rounded-xl border border-slate-800 bg-slate-900/30 p-4">
      <div class="flex items-center justify-between gap-3">
        <h2 class="text-sm font-semibold uppercase tracking-wider text-slate-400">
          {{ EDITOR_COPY.sectionStates }}
        </h2>
        <button
          type="button"
          class="rounded-lg border border-slate-600 px-3 py-1.5 text-xs hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
          @click="addState"
        >
          {{ EDITOR_COPY.addState }}
        </button>
      </div>

      <ul class="mt-4 space-y-4">
        <li
          v-for="(state, index) in draft.states"
          :key="stateRowKey(state, index)"
          class="rounded-lg border border-slate-800 bg-slate-950/60 p-4"
        >
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="block text-sm">
              <span class="text-slate-400">{{ EDITOR_COPY.stateId }}</span>
              <input
                v-model="state.id"
                type="text"
                class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
            </label>
            <label class="block text-sm">
              <span class="text-slate-400">{{ EDITOR_COPY.stateLabel }}</span>
              <input
                v-model="state.label"
                type="text"
                class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
            </label>
            <label class="col-span-full block text-sm sm:col-span-2">
              <span class="text-slate-400">{{ EDITOR_COPY.screenTitle }}</span>
              <input
                v-model="state.screenTitle"
                type="text"
                class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
            </label>
            <label class="col-span-full block text-sm sm:col-span-2">
              <span class="text-slate-400">{{ EDITOR_COPY.screenDescription }}</span>
              <input
                :model-value="state.screenDescription ?? ''"
                @update:model-value="(v: string) => setScreenDescription(state, v)"
                type="text"
                class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
            </label>
            <label class="col-span-full flex items-center gap-2 text-sm sm:col-span-2">
              <input
                v-model="state.isTerminal"
                type="checkbox"
                class="size-4 rounded border-slate-600 bg-slate-900 text-emerald-600 focus:ring-emerald-500"
              >
              <span class="text-slate-300">{{ EDITOR_COPY.isTerminal }}</span>
            </label>
          </div>
          <button
            type="button"
            class="mt-3 text-xs text-red-400 hover:text-red-300 focus:outline-none focus-visible:underline"
            :disabled="draft.states.length <= 1"
            @click="removeState(index)"
          >
            {{ EDITOR_COPY.removeState }}
          </button>
        </li>
      </ul>
    </section>

    <section class="rounded-xl border border-slate-800 bg-slate-900/30 p-4">
      <div class="flex items-center justify-between gap-3">
        <h2 class="text-sm font-semibold uppercase tracking-wider text-slate-400">
          {{ EDITOR_COPY.sectionTransitions }}
        </h2>
        <button
          type="button"
          class="rounded-lg border border-slate-600 px-3 py-1.5 text-xs hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
          :disabled="draft.states.length < 2"
          @click="addTransition"
        >
          {{ EDITOR_COPY.addTransition }}
        </button>
      </div>

      <ul class="mt-4 space-y-4">
        <li
          v-for="(transition, index) in draft.transitions"
          :key="transitionRowKey(transition, index)"
          class="rounded-lg border border-slate-800 bg-slate-950/60 p-4"
        >
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="block text-sm">
              <span class="text-slate-400">{{ EDITOR_COPY.transitionId }}</span>
              <input
                v-model="transition.id"
                type="text"
                class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
            </label>
            <label class="block text-sm">
              <span class="text-slate-400">{{ EDITOR_COPY.transitionLabel }}</span>
              <input
                v-model="transition.label"
                type="text"
                class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
            </label>
            <label class="block text-sm">
              <span class="text-slate-400">{{ EDITOR_COPY.transitionFrom }}</span>
              <select
                v-model="transition.from"
                class="select-field mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
                <option
                  v-for="state in draft.states"
                  :key="`from-${state.id}`"
                  :value="state.id"
                >
                  {{ state.label }}
                </option>
              </select>
            </label>
            <label class="block text-sm">
              <span class="text-slate-400">{{ EDITOR_COPY.transitionTo }}</span>
              <select
                v-model="transition.to"
                class="select-field mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
                <option
                  v-for="state in draft.states"
                  :key="`to-${state.id}`"
                  :value="state.id"
                >
                  {{ state.label }}
                </option>
              </select>
            </label>
          </div>
          <button
            type="button"
            class="mt-3 text-xs text-red-400 hover:text-red-300 focus:outline-none focus-visible:underline"
            @click="removeTransition(index)"
          >
            {{ EDITOR_COPY.removeTransition }}
          </button>
        </li>
      </ul>

      <p
        v-if="draft.transitions.length === 0"
        class="mt-4 text-sm text-slate-500"
        role="status"
      >
        {{ EDITOR_COPY.emptyTransitions }}
      </p>
    </section>

    <div class="flex flex-wrap gap-3">
      <button
        type="button"
        class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        @click="applyChanges"
      >
        {{ EDITOR_COPY.applyChanges }}
      </button>
      <button
        type="button"
        class="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
        :disabled="!isDirty"
        @click="discardChanges"
      >
        {{ EDITOR_COPY.discardChanges }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { EDITOR_COPY } from '~/constants/editor'
import type { FlowDefinition, FlowSnapshot, State, Transition } from '~/types/flow'
import { cloneFlowDefinition } from '~/utils/flow-clone'
import { createState, createTransition, removeState as dropState, removeTransition as dropTransition } from '~/utils/flow-mutate'

const emit = defineEmits<{
  applied: []
  draftUpdate: [flow: FlowDefinition]
}>()

const { flow, commitFlow, setMessage, clearMessage, message } = useFlowStore()

const draft = ref<FlowDefinition>(cloneFlowDefinition(flow.value))
const draftDescription = ref(flow.value.description ?? '')

const isDirty = computed(() => {
  const normalized = normalizeDraft()
  return JSON.stringify(normalized) !== JSON.stringify(flow.value)
})

function setScreenDescription(state: State, value: string) {
  const trimmed = value.trim()
  if (trimmed) {
    state.screenDescription = trimmed
  } else {
    delete state.screenDescription
  }
}

watch(
  flow,
  (next) => {
    syncDraftFromFlow(next)
  },
  { deep: true },
)

watch(
  draft,
  (next) => {
    emit('draftUpdate', next)
  },
  { deep: true, immediate: true },
)

watch(isDirty, (dirty) => {
  if (dirty) {
    setMessage('warning', EDITOR_COPY.draftDirty)
  } else if (message.value?.text === EDITOR_COPY.draftDirty) {
    clearMessage()
  }
})

function syncDraftFromFlow(source: FlowSnapshot) {
  draft.value = cloneFlowDefinition(source)
  draftDescription.value = source.description ?? ''
}

function normalizeDraft(): FlowDefinition {
  const description = draftDescription.value.trim()
  const states = draft.value.states.map((state) => ({
    ...state,
    id: state.id.trim(),
    label: state.label.trim(),
    screenTitle: state.screenTitle.trim(),
    ...(state.screenDescription?.trim()
      ? { screenDescription: state.screenDescription.trim() }
      : {}),
    ...(state.isTerminal === true ? { isTerminal: true } : {}),
  }))
  const transitions = draft.value.transitions.map((transition) => ({
    ...transition,
    id: transition.id.trim(),
    from: transition.from.trim(),
    to: transition.to.trim(),
    label: transition.label.trim(),
  }))
  return {
    ...draft.value,
    name: draft.value.name.trim(),
    states,
    transitions,
    ...(description ? { description } : {}),
  }
}

function applyChanges() {
  const candidate = normalizeDraft()
  if (commitFlow(candidate)) {
    syncDraftFromFlow(flow.value)
    emit('applied')
  }
}

function discardChanges() {
  syncDraftFromFlow(flow.value)
}

function addState() {
  const state = createState(draft.value)
  draft.value = {
    ...draft.value,
    states: [...draft.value.states, state],
    initialStateId: draft.value.initialStateId || state.id,
  }
}

function removeState(index: number) {
  const state = draft.value.states[index]
  if (!state) {
    return
  }
  draft.value = dropState(draft.value, state.id)
}

function addTransition() {
  const from = draft.value.states[0]?.id ?? ''
  const to = draft.value.states[1]?.id ?? from
  const transition = createTransition(draft.value, { from, to })
  draft.value = {
    ...draft.value,
    transitions: [...draft.value.transitions, transition],
  }
}

function removeTransition(index: number) {
  const transition = draft.value.transitions[index]
  if (!transition) {
    return
  }
  draft.value = dropTransition(draft.value, transition.id)
}

function stateRowKey(state: State, index: number): string {
  return `${index}-${state.id}`
}

function transitionRowKey(transition: Transition, index: number): string {
  return `${index}-${transition.id}`
}

defineExpose({
  syncDraftFromFlow,
})
</script>
