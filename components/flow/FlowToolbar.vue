<template>
  <div class="space-y-4">
    <div class="flex flex-wrap gap-3">
      <button
        type="button"
        class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:opacity-50"
        :disabled="status === 'loading'"
        @click="saveToLocalStorage()"
      >
        {{ FLOW_STORE_COPY.saveLabel }}
      </button>
      <button
        type="button"
        class="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 disabled:opacity-50"
        :disabled="status === 'loading'"
        @click="onReset"
      >
        {{ FLOW_STORE_COPY.resetLabel }}
      </button>
      <button
        type="button"
        class="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 disabled:opacity-50"
        :disabled="status === 'loading'"
        @click="onExport"
      >
        {{ FLOW_STORE_COPY.exportLabel }}
      </button>
    </div>

    <details class="rounded-xl border border-slate-800 bg-slate-900/30">
      <summary class="cursor-pointer px-4 py-3 text-sm font-medium">
        {{ FLOW_STORE_COPY.importLabel }}
      </summary>
      <div class="border-t border-slate-800 p-4">
        <label class="sr-only" for="flow-json-import">{{ FLOW_STORE_COPY.importLabel }}</label>
        <textarea
          id="flow-json-import"
          v-model="importDraft"
          rows="8"
          class="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-200 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          spellcheck="false"
        />
        <button
          type="button"
          class="mt-3 rounded-lg bg-slate-700 px-4 py-2 text-sm hover:bg-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 disabled:opacity-50"
          :disabled="status === 'loading'"
          @click="onImport"
        >
          {{ FLOW_STORE_COPY.importApplyLabel }}
        </button>
      </div>
    </details>

    <pre
      v-if="exportedPreview"
      class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-300"
    >{{ exportedPreview }}</pre>
  </div>
</template>

<script setup lang="ts">
import { FLOW_STORE_COPY } from '~/constants/ui'

const emit = defineEmits<{
  reset: []
  imported: []
}>()

const { status, saveToLocalStorage, loadFromJson, resetToExample, exportJson } = useFlowStore()

const importDraft = ref('')
const exportedPreview = ref('')

function onReset() {
  resetToExample()
  exportedPreview.value = ''
  emit('reset')
}

function onExport() {
  exportedPreview.value = exportJson()
}

function onImport() {
  if (loadFromJson(importDraft.value)) {
    emit('imported')
  }
}
</script>
