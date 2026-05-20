<template>
  <section class="space-y-6">
    <FlowExamplePicker @loaded="onExternalFlowChange" />

    <div class="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]">
      <div class="space-y-6">
        <FlowEditor
          ref="editorRef"
          @draft-update="draftForAnalysis = $event"
        />
        <FlowExportPanel :flow="draftForAnalysis" />
        <FlowToolbar @reset="onExternalFlowChange" @imported="onExternalFlowChange" />
      </div>

      <div class="space-y-6">
        <FlowPreviewPanel :flow="draftForAnalysis" />
        <FlowAnalysisPanel :flow-override="draftForAnalysis" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { FlowDefinition, FlowSnapshot } from '~/types/flow'
import { cloneFlowDefinition } from '~/utils/flow-clone'

const { flow, hydrate } = useFlowStore()

const editorRef = ref<{ syncDraftFromFlow: (source: FlowSnapshot) => void } | null>(null)
const draftForAnalysis = ref<FlowDefinition>(cloneFlowDefinition(flow.value))

onMounted(() => {
  hydrate()
  onExternalFlowChange()
})

function onExternalFlowChange() {
  editorRef.value?.syncDraftFromFlow(flow.value)
  draftForAnalysis.value = cloneFlowDefinition(flow.value)
}
</script>
