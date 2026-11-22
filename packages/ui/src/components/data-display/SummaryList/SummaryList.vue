<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
export interface SummaryItem {
  /** Name of the row, drawn as the `dt`; also the row key, so it must be unique within the list. */
  label: string
  /** Plain-text value; leave it out when the `value` slot draws the content (a tag, a link). */
  value?: string
}

withDefaults(
  defineProps<{
    /** Label and value rows; labels must be unique because they key the rows. */
    items: SummaryItem[]
    /** `panel` sits on a tinted block with tracked labels; `plain` is a bare key/value list. */
    variant?: 'panel' | 'plain'
    /** Label above the value at every width, for a single-item note. */
    stacked?: boolean
  }>(),
  { variant: 'panel' },
)

defineSlots<{
  /** Replaces the value text of one row, e.g. with a tag or link; `item.value` is the fallback content. */
  value?: (props: { item: SummaryItem }) => unknown
}>()
</script>

<template>
  <dl
    :class="[
      'flex flex-col',
      variant === 'panel' ? 'gap-4 rounded-control bg-surface-muted p-4 sm:gap-3 sm:p-5' : 'gap-2.5',
    ]"
  >
    <div
      v-for="item in items"
      :key="item.label"
      :class="[
        'grid grid-cols-1 gap-x-6 gap-y-1',
        stacked ? '' : variant === 'panel' ? 'sm:grid-cols-[158px_minmax(0,1fr)]' : 'sm:grid-cols-[150px_minmax(0,1fr)]',
      ]"
    >
      <dt
        :class="
          variant === 'panel'
            ? 'text-eyebrow-lg uppercase text-ink-muted sm:pt-0.5'
            : 'text-ui text-ink-muted'
        "
      >
        {{ item.label }}
      </dt>
      <dd class="min-w-0 text-ui text-ink">
        <slot
          name="value"
          :item="item"
        >
          {{ item.value }}
        </slot>
      </dd>
    </div>
  </dl>
</template>
