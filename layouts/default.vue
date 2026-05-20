<template>
  <div class="min-h-screen bg-slate-950 text-slate-100">
    <header class="border-b border-slate-800">
      <div class="mx-auto flex max-w-6xl items-baseline justify-between gap-4 px-4 py-6">
        <div>
          <h1 class="text-xl font-semibold tracking-tight">
            {{ APP_COPY.title }}
          </h1>
          <p class="mt-1 text-sm text-slate-400">
            {{ APP_COPY.tagline }}
          </p>
        </div>
        <span class="shrink-0 text-xs uppercase tracking-wider text-slate-500">
          {{ APP_COPY.phaseLabel }}
        </span>
      </div>
    </header>
    <main class="mx-auto max-w-6xl px-4 py-8">
      <slot />
    </main>
    <FlowToast />
  </div>
</template>

<script setup lang="ts">
import { APP_COPY } from '~/constants/ui'
</script>
