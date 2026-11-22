<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
export interface FactItem {
  /** Term shown in the first column; also the row key, so it must be unique within the list. */
  label: string
  /** Plain-text value; leave it out when the `value` slot draws the content. */
  value?: string
  /** Bold value, for the fact that matters most in the list. */
  strong?: boolean
  /** Sets the value in a monospace face, for URLs, ids and other literal strings. */
  mono?: boolean
  /** Secondary line under the value. */
  note?: string
}

withDefaults(
  defineProps<{
    /** Label and value pairs, in display order; labels must be unique because they key the rows. */
    items: FactItem[]
    /** `wide` is the labelled rows of the endpoints block; `compact` fits a sidebar card. */
    variant?: 'compact' | 'wide'
  }>(),
  { variant: 'compact' },
)

defineSlots<{
  /** Replaces the value text of one fact, e.g. with a link or a copy button; the item's `note` still renders below it. */
  value?: (props: { item: FactItem }) => unknown
}>()
</script>

<template>
  <dl :class="['grid gap-x-4', variant === 'wide' ? 'gap-y-2.5 sm:grid-cols-[168px_minmax(0,1fr)]' : 'grid-cols-[104px_minmax(0,1fr)] gap-y-2.5']">
    <template
      v-for="item in items"
      :key="item.label"
    >
      <dt :class="['text-ink-muted', variant === 'wide' ? 'text-ui' : 'text-body']">
        {{ item.label }}
      </dt>
      <dd :class="['min-w-0 break-words', variant === 'wide' ? 'mb-2 text-ui sm:mb-0' : 'text-body', item.strong ? 'font-bold' : '']">
        <slot
          name="value"
          :item="item"
        >
          <span :class="item.mono ? 'font-mono text-body-sm' : ''">{{ item.value }}</span>
        </slot>
        <span
          v-if="item.note"
          class="mt-1 block text-caption font-normal text-ink-muted"
        >{{ item.note }}</span>
      </dd>
    </template>
  </dl>
</template>
