<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { useId } from 'vue'
import { focusRing, touchTarget } from '../../../utils/classes'
import RemovableChip from '../RemovableChip/RemovableChip.vue'

export interface ActiveFilter {
  /** Stable key, passed back in the `remove` payload. */
  id: string
  /** Text shown in the chip; also part of the remove button's accessible name. */
  label: string
}

withDefaults(
  defineProps<{
    /** Chips to render, in order; the whole component renders nothing when the list is empty. */
    filters: ActiveFilter[]
    /** Lead-in text before the chips; it also names the group for screen readers. Pass a translation. */
    heading?: string
    /** Text of the button that drops every filter at once; pass a translation. */
    clearLabel?: string
    /** Prefix of each chip's remove button name, announced as "prefix: filter label"; pass a translation. */
    removeLabel?: string
  }>(),
  { heading: 'Active filters', clearLabel: 'Clear all', removeLabel: 'Remove filter' },
)

defineEmits<{
  /** Fires when a chip's remove button is activated; payload is the `id` of that filter. */
  remove: [id: string]
  /** Fires when the clear-all button is activated; the parent is expected to empty `filters`. */
  clear: []
}>()

const headingId = useId()
</script>

<template>
  <div
    v-if="filters.length"
    role="group"
    :aria-labelledby="headingId"
    class="flex flex-wrap items-center gap-2 text-body"
  >
    <span
      :id="headingId"
      class="text-ink-muted"
    >{{ heading }}</span>
    <RemovableChip
      v-for="filter in filters"
      :key="filter.id"
      :label="filter.label"
      :remove-label="removeLabel"
      @remove="$emit('remove', filter.id)"
    />
    <button
      type="button"
      :class="['underline underline-offset-2 hover:text-ink-muted', focusRing, touchTarget]"
      @click="$emit('clear')"
    >
      {{ clearLabel }}
    </button>
  </div>
</template>
