<template>
  <div class="min-h-screen bg-slate-950 text-slate-100">
    <header class="border-b border-slate-800">
      <div class="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-4 px-4 py-6">
        <div>
          <h1 class="text-xl font-semibold tracking-tight">
            {{ APP_COPY.title }}
          </h1>
          <p class="mt-1 text-sm text-slate-400">
            {{ APP_COPY.tagline }}
          </p>
        </div>
        <nav
          class="flex shrink-0 items-center gap-4"
          :aria-label="APP_COPY.linksNavLabel"
        >
          <a
            v-for="link in PROJECT_LINKS"
            :key="link.id"
            :href="link.href"
            class="text-sm text-slate-400 underline-offset-4 hover:text-emerald-400 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ link.label }}
          </a>
        </nav>
      </div>
    </header>
    <main class="mx-auto max-w-6xl px-4 py-8">
      <slot />
    </main>
    <FlowToast />
  </div>
</template>

<script setup lang="ts">
import { APP_COPY, PROJECT_LINKS } from '~/constants/ui'
</script>
