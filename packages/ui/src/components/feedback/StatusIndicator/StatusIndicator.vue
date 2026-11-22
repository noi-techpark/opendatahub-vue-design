<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
export type StatusTone = 'success' | 'warning' | 'danger' | 'muted' | 'none'

withDefaults(
  defineProps<{
    /** Colour and shape of the dot; `none` draws a dash with no label, for a status that does not apply. */
    tone?: StatusTone
    /** Bolds and colours the label, for a status that is the whole point of the row. */
    strong?: boolean
    /** Spoken in place of the dash drawn for `none`. */
    noneLabel?: string
  }>(),
  { tone: 'muted', noneLabel: 'Not applicable' },
)

defineSlots<{
  /** Status text next to the dot; not rendered for `tone="none"`. */
  default?: () => unknown
}>()

const dotClasses: Record<Exclude<StatusTone, 'none'>, string> = {
  success: 'rounded-full bg-accent',
  warning: 'rounded-full bg-warning-dot',
  danger: 'rounded-full bg-danger',
  muted: 'rounded-inner bg-ink-disabled',
}

const textClasses: Record<Exclude<StatusTone, 'none'>, string> = {
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  muted: 'text-ink',
}
</script>

<template>
  <span
    v-if="tone === 'none'"
    class="text-ink-muted"
  >
    <span aria-hidden="true">—</span>
    <span class="sr-only">{{ noneLabel }}</span>
  </span>
  <span
    v-else
    class="inline-flex items-baseline gap-2"
  >
    <span
      :class="['size-2.5 shrink-0 self-center', dotClasses[tone]]"
      aria-hidden="true"
    />
    <span :class="strong ? ['font-bold', textClasses[tone]] : ''"><slot /></span>
  </span>
</template>
