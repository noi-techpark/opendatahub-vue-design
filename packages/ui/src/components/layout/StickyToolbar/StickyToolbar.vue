<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
// z-20 keeps it under the header (z-30): it parks at the header's lower edge and never covers it.
defineProps<{
  /** Accessible name of the toolbar; pass a translation. */
  label: string
}>()

defineSlots<{
  /** The buttons that act on the page, at the start of the bar. */
  default?: () => unknown
  /** Buttons at the end of the bar, such as Cancel and Save; the primary one last. */
  actions?: () => unknown
  /** A line under the buttons, such as what is being edited and whether it is saved; the row is omitted when empty. */
  status?: () => unknown
}>()
</script>

<template>
  <div
    role="toolbar"
    :aria-label="label"
    class="sticky top-[var(--odh-header-height,65px)] z-20 -mx-1 flex flex-wrap items-center gap-x-2 gap-y-2 border-b border-line bg-surface px-1 py-3"
  >
    <slot />
    <span
      v-if="$slots.actions"
      class="ml-auto flex items-center gap-2"
    >
      <slot name="actions" />
    </span>
    <p
      v-if="$slots.status"
      class="basis-full text-body-sm text-ink-muted"
    >
      <slot name="status" />
    </p>
  </div>
</template>
