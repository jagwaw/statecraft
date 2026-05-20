<template>
  <section>
    <h3
      class="text-sm font-medium"
      :class="titleClass"
    >
      {{ title }}
      <span class="ml-1 font-normal text-slate-500">({{ issues.length }})</span>
    </h3>
    <ul class="mt-2 space-y-2">
      <li
        v-for="issue in issues"
        :key="issueKey(issue)"
        class="rounded-lg border px-3 py-2 text-sm"
        :class="itemClass"
      >
        {{ issue.message }}
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { AnalysisIssue } from '~/types/analysis'

const props = defineProps<{
  title: string
  issues: AnalysisIssue[]
  tone: 'amber' | 'red'
}>()

const titleClass = computed(() =>
  props.tone === 'amber' ? 'text-amber-300' : 'text-red-300',
)

const itemClass = computed(() =>
  props.tone === 'amber'
    ? 'border-amber-900/60 bg-amber-950/20 text-amber-100'
    : 'border-red-900/60 bg-red-950/20 text-red-100',
)

function issueKey(issue: AnalysisIssue): string {
  return `${issue.kind}-${issue.stateId ?? ''}-${issue.transitionId ?? ''}-${issue.message}`
}
</script>
