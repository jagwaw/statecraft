<template>
  <section
    class="rounded-xl border border-slate-800 bg-slate-900/30 p-5"
    aria-labelledby="export-heading"
  >
    <h2
      id="export-heading"
      class="text-lg font-medium"
    >
      {{ EXPORT_COPY.panelTitle }}
    </h2>

    <div
      class="mt-4 flex gap-2 border-b border-slate-800"
      role="tablist"
    >
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        class="border-b-2 px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        :class="activeTab === tab.id ? 'border-emerald-500 text-emerald-300' : 'border-transparent text-slate-400 hover:text-slate-200'"
        :aria-selected="activeTab === tab.id"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <p class="mt-3 text-xs text-slate-500">
      {{ activeTab === 'composable' ? EXPORT_COPY.composableHint : EXPORT_COPY.mermaidHint }}
    </p>

    <div class="relative mt-4">
      <button
        type="button"
        class="absolute right-3 top-3 z-10 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
        @click="copyActive"
      >
        {{ copied ? EXPORT_COPY.copiedLabel : EXPORT_COPY.copyLabel }}
      </button>
      <pre
        class="max-h-72 overflow-auto rounded-lg border border-slate-800 bg-slate-950 p-4 pt-12 font-mono text-xs leading-relaxed text-slate-300"
      ><code>{{ activeContent }}</code></pre>
    </div>
  </section>
</template>

<script setup lang="ts">
import { EXPORT_COPY } from '~/constants/export'
import type { FlowSnapshot } from '~/types/flow'
import { exportFlowComposable } from '~/utils/flow-export-composable'
import { exportFlowMermaid } from '~/utils/flow-export-mermaid'

const props = defineProps<{
  flow: FlowSnapshot
}>()

const tabs = [
  { id: 'composable' as const, label: EXPORT_COPY.composableTab },
  { id: 'mermaid' as const, label: EXPORT_COPY.mermaidTab },
]

const activeTab = ref<'composable' | 'mermaid'>('composable')
const copied = ref(false)

const composableCode = computed(() => exportFlowComposable(props.flow))
const mermaidCode = computed(() => exportFlowMermaid(props.flow))

const activeContent = computed(() =>
  activeTab.value === 'composable' ? composableCode.value : mermaidCode.value,
)

let copyTimeout: ReturnType<typeof setTimeout> | undefined

async function copyActive() {
  if (!import.meta.client) {
    return
  }
  try {
    await navigator.clipboard.writeText(activeContent.value)
    copied.value = true
    if (copyTimeout) {
      clearTimeout(copyTimeout)
    }
    copyTimeout = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    copied.value = false
  }
}

onUnmounted(() => {
  if (copyTimeout) {
    clearTimeout(copyTimeout)
  }
})
</script>
