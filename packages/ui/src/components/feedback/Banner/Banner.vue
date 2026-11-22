<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Info } from '@lucide/vue'

defineSlots<{
  /** Replaces the default info icon; the icon is decorative and hidden from assistive technology. */
  icon?: () => unknown
  /** Message; keep it to a sentence so the action can sit beside it. */
  default?: () => unknown
  /** Control aligned to the end of the bar, wrapping below the text on narrow screens. */
  action?: () => unknown
}>()
</script>

<template>
  <div
    role="status"
    class="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-control bg-surface-muted px-4 py-3.5 text-body text-ink sm:px-5"
  >
    <span
      class="flex size-5 shrink-0 items-center justify-center self-start text-ink sm:self-center [&>svg]:size-5"
      aria-hidden="true"
    >
      <slot name="icon"><Info /></slot>
    </span>
    <p class="min-w-[min(100%,16rem)] flex-1">
      <slot />
    </p>
    <div
      v-if="$slots.action"
      class="shrink-0"
    >
      <slot name="action" />
    </div>
  </div>
</template>
