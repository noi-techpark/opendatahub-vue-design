<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
withDefaults(
  defineProps<{
    /** Keeps the bar at the bottom of the viewport while a long form scrolls under it. */
    sticky?: boolean
  }>(),
  { sticky: true },
)

defineSlots<{
  /** What happened to the last attempt, such as a saved or failed notice; the row is omitted when empty. */
  default?: () => unknown
  /** The buttons that act on the form, the primary one last; they sit at the end of the bar. */
  actions?: () => unknown
}>()
</script>

<template>
  <div :class="['z-10 border-t border-line bg-surface', sticky ? 'sticky bottom-0' : '']">
    <div class="flex flex-col gap-2 py-3">
      <div v-if="$slots.default">
        <slot />
      </div>
      <div class="flex flex-wrap items-center justify-end gap-3">
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>
