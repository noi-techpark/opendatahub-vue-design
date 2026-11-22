<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { focusRing, touchTarget } from '../../../utils/classes'

defineProps<{
  /** Removes the chip from the tab order and dims it; the selected state is kept. */
  disabled?: boolean
}>()

/** Whether the chip is on; each click flips it. For a single choice from a set use `ChoiceChipGroup`. */
const selected = defineModel<boolean>('selected', { default: false })

defineSlots<{
  /** Chip text, optionally with a small icon. */
  default?: () => unknown
}>()
</script>

<template>
  <button
    type="button"
    :aria-pressed="selected"
    :disabled="disabled"
    :class="[
      'inline-flex h-[28.5px] items-center justify-center whitespace-nowrap rounded-control border px-2.5 text-body-sm transition-colors disabled:pointer-events-none disabled:opacity-50',
      selected ? 'border-ink bg-ink text-primary-on' : 'border-line bg-surface text-ink hover:bg-surface-muted',
      focusRing,
      touchTarget,
    ]"
    @click="selected = !selected"
  >
    <slot />
  </button>
</template>
