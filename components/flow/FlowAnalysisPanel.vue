<template>
  <aside
    class="rounded-xl border border-slate-800 bg-slate-900/50 p-5"
    aria-labelledby="analysis-heading"
  >
    <h2
      id="analysis-heading"
      class="text-lg font-medium"
    >
      {{ ANALYSIS_COPY.panelTitle }}
    </h2>
    <p class="mt-1 text-sm text-slate-400">
      {{ ANALYSIS_COPY.panelSubtitle }}
    </p>

    <p
      v-if="!hasIssues"
      class="mt-6 rounded-lg border border-emerald-800/60 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-200"
      role="status"
    >
      {{ ANALYSIS_COPY.allClear }}
    </p>

    <div
      v-else
      class="mt-6 space-y-6"
    >
      <AnalysisIssueGroup
        v-if="unreachableIssues.length > 0"
        :title="ANALYSIS_COPY.unreachableTitle"
        :issues="unreachableIssues"
        tone="amber"
      />
      <AnalysisIssueGroup
        v-if="deadEndIssues.length > 0"
        :title="ANALYSIS_COPY.deadEndTitle"
        :issues="deadEndIssues"
        tone="red"
      />
      <p
        v-if="deadEndIssues.length > 0"
        class="text-xs text-slate-500"
      >
        {{ ANALYSIS_COPY.markTerminalHint }}
      </p>
      <AnalysisIssueGroup
        v-if="missingTargetIssues.length > 0"
        :title="ANALYSIS_COPY.missingTargetTitle"
        :issues="missingTargetIssues"
        tone="red"
      />
    </div>

    <dl class="mt-6 grid grid-cols-3 gap-3 border-t border-slate-800 pt-4 text-center">
      <div>
        <dt class="text-xs uppercase tracking-wider text-slate-500">
          Issues
        </dt>
        <dd class="mt-1 text-xl font-semibold tabular-nums text-slate-200">
          {{ analysis.issues.length }}
        </dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wider text-slate-500">
          States
        </dt>
        <dd class="mt-1 text-xl font-semibold tabular-nums text-slate-200">
          {{ flow.states.length }}
        </dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wider text-slate-500">
          Transitions
        </dt>
        <dd class="mt-1 text-xl font-semibold tabular-nums text-slate-200">
          {{ flow.transitions.length }}
        </dd>
      </div>
    </dl>
  </aside>
</template>

<script setup lang="ts">
import { ANALYSIS_COPY, ANALYSIS_ISSUE_KIND } from '~/constants/analysis'
import type { FlowSnapshot } from '~/types/flow'
import { analyzeFlow } from '~/utils/flow-analyze'

const props = defineProps<{
  flowOverride?: FlowSnapshot
}>()

const { flow } = useFlowStore()

const analysisTarget = computed(() => props.flowOverride ?? flow.value)
const analysis = computed(() => analyzeFlow(analysisTarget.value))
const hasIssues = computed(() => analysis.value.issues.length > 0)

const unreachableIssues = computed(() =>
  analysis.value.issues.filter((i) => i.kind === ANALYSIS_ISSUE_KIND.unreachableState),
)
const deadEndIssues = computed(() =>
  analysis.value.issues.filter((i) => i.kind === ANALYSIS_ISSUE_KIND.deadEndNoRecovery),
)
const missingTargetIssues = computed(() =>
  analysis.value.issues.filter((i) => i.kind === ANALYSIS_ISSUE_KIND.transitionMissingTarget),
)
</script>
