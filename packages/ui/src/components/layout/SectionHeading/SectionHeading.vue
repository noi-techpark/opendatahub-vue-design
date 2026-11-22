<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
withDefaults(
  defineProps<{
    /** Heading content; its element level is set by `level`. */
    title: string
    /** Small accent-coloured uppercase label above the title, to name the category or step. */
    eyebrow?: string
    /** Heading element rendered, chosen for document outline rather than size. */
    level?: 2 | 3
    /** Id of the heading element, for a section that names itself with `aria-labelledby`. */
    headingId?: string
  }>(),
  { level: 2 },
)

defineSlots<{
  /** Link or button aligned to the end of the heading row, such as "View all"; omitted when empty. */
  action?: () => unknown
}>()
</script>

<template>
  <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
    <div class="min-w-0">
      <p
        v-if="eyebrow"
        class="mb-2 text-eyebrow-lg uppercase tracking-widest text-accent"
      >
        {{ eyebrow }}
      </p>
      <component
        :is="`h${level}`"
        :id="headingId"
        class="text-title md:text-title-lg"
      >
        {{ title }}
      </component>
    </div>
    <div
      v-if="$slots.action"
      class="shrink-0 pb-1 text-ui font-bold"
    >
      <slot name="action" />
    </div>
  </div>
</template>
