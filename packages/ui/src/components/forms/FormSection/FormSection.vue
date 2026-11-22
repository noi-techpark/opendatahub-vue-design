<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { useId } from 'vue'

defineSlots<{
  /** The section's fields, usually several `FormField`s. */
  default?: () => unknown
}>()

defineProps<{
  /** Section heading rendered as an `h2`; it names the region for assistive tech. */
  title: string
  /** Secondary note opposite the title. */
  aside?: string
}>()

const titleId = useId()
</script>

<template>
  <section
    :aria-labelledby="titleId"
    class="rounded-control border-1.5 border-dashed border-ink-disabled bg-surface-sunken p-4 sm:px-[21px] sm:py-5"
  >
    <div class="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <h2
        :id="titleId"
        class="text-title-sm"
      >
        {{ title }}
      </h2>
      <p
        v-if="aside"
        class="text-body-sm text-ink-muted"
      >
        {{ aside }}
      </p>
    </div>
    <slot />
  </section>
</template>
