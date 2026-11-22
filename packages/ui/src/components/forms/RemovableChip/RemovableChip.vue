<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { X } from '@lucide/vue'
import { touchTarget } from '../../../utils/classes'

withDefaults(defineProps<{
  /** Chip text; the remove button's accessible name repeats it so several chips stay distinguishable. */
  label: string
  /** Prefix of the remove button's accessible name, announced as "prefix: label"; pass a translation. */
  removeLabel?: string
}>(), {
  removeLabel: 'Remove filter',
})

defineEmits<{
  /** Fires when the X button is activated; the chip does not hide itself, so the parent drops it. */
  remove: []
}>()
</script>

<template>
  <span class="inline-flex h-7 items-center gap-1.5 rounded-control bg-ink pl-2.5 pr-1.5 text-body text-primary-on">
    {{ label }}
    <button
      type="button"
      :aria-label="`${removeLabel}: ${label}`"
      :class="[
        'inline-flex size-4 items-center justify-center rounded-inner transition-colors hover:bg-primary-on/20',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-on',
        touchTarget,
      ]"
      @click="$emit('remove')"
    >
      <X
        class="size-3.5"
        aria-hidden="true"
      />
    </button>
  </span>
</template>
