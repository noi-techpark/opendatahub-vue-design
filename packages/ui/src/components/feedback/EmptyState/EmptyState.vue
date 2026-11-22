<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
defineSlots<{
  /** Illustration above the message, hidden from assistive technology; omitted when empty. */
  icon?: () => unknown
  /** Message saying why there is nothing to show and what to do about it. */
  default?: () => unknown
  /** Control below the message that resolves the empty state, such as a create button; omitted when empty. */
  action?: () => unknown
}>()
</script>

<template>
  <div class="flex flex-col items-center gap-3 rounded-control border border-line px-4 py-10 text-center">
    <span
      v-if="$slots.icon"
      class="[&>svg]:size-6"
      aria-hidden="true"
    >
      <slot name="icon" />
    </span>
    <p class="max-w-measure text-body-lg">
      <slot />
    </p>
    <div v-if="$slots.action">
      <slot name="action" />
    </div>
  </div>
</template>
