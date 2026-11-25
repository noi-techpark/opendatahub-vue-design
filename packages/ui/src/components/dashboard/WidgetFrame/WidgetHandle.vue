<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { GripVertical } from '@lucide/vue'
import { focusRing } from '../../../utils/classes'

defineProps<{
  /** Accessible name; the frame fills in the widget's title. */
  label: string
  /** Whether the widget is picked up: arrow keys move it. */
  grabbed: boolean
}>()
</script>

<template>
  <button
    type="button"
    :aria-label="label"
    :aria-pressed="grabbed"
    :title="label"
    :class="[
      'widget-handle inline-flex size-9 shrink-0 cursor-grab items-center justify-center rounded-control text-ink-muted hover:bg-surface-muted pointer-coarse:size-11',
      grabbed ? 'bg-primary text-on-primary hover:bg-primary' : '',
      focusRing,
    ]"
  >
    <GripVertical
      class="size-4"
      aria-hidden="true"
    />
  </button>
</template>
