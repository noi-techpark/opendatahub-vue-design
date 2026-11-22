<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
withDefaults(
  defineProps<{
    /** Heading drawn above the content; the panel has no heading when omitted. */
    title?: string
    /** Level of the title element, chosen to fit the page outline rather than for size. */
    headingLevel?: 2 | 3 | 4
  }>(),
  { headingLevel: 2 },
)

defineSlots<{
  /** Body of the panel, drawn under the title. */
  default?: () => unknown
}>()
</script>

<template>
  <section class="rounded-control border border-line bg-surface p-5">
    <component
      :is="`h${headingLevel}`"
      v-if="title"
      class="mb-4 text-body-lg font-bold"
    >
      {{ title }}
    </component>
    <slot />
  </section>
</template>
