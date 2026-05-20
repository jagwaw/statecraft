<template>
  <div class="flex flex-wrap items-end gap-3">
    <label class="block text-sm">
      <span class="text-slate-400">{{ EXAMPLES_COPY.label }}</span>
      <select
        v-model="selectedId"
        class="select-field mt-1 block min-w-[12rem] rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
      >
        <option
          v-for="option in EXAMPLE_FLOW_OPTIONS"
          :key="option.id"
          :value="option.id"
        >
          {{ option.label }}
        </option>
      </select>
    </label>
    <button
      type="button"
      class="rounded-lg border border-slate-600 px-4 py-2 text-sm hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
      @click="onLoad"
    >
      {{ EXAMPLES_COPY.loadLabel }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { EXAMPLES_COPY, EXAMPLE_FLOW_OPTIONS, type ExampleFlowId } from '~/constants/examples'

const emit = defineEmits<{
  loaded: []
}>()

const { loadExample } = useFlowStore()

const selectedId = ref<ExampleFlowId>('checkout')

function onLoad() {
  loadExample(selectedId.value)
  emit('loaded')
}
</script>
