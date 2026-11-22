<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
defineProps<{
  /** Headline of the prompt; keep it to one short sentence. */
  title: string
  /** Supporting text under the headline, to explain the benefit or what happens next. */
  description?: string
}>()

defineSlots<{
  /** Buttons or links, placed beside the text on large screens and below it on small ones; omitted when empty. */
  actions?: () => unknown
}>()
</script>

<template>
  <section class="flex flex-col gap-6 rounded-control border-1.5 border-ink bg-surface p-6 md:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
    <div class="max-w-measure">
      <h2 class="text-title">
        {{ title }}
      </h2>
      <p
        v-if="description"
        class="mt-2 text-body-lg text-ink-muted"
      >
        {{ description }}
      </p>
    </div>
    <div
      v-if="$slots.actions"
      class="flex flex-wrap items-center gap-3 lg:shrink-0"
    >
      <slot name="actions" />
    </div>
  </section>
</template>
