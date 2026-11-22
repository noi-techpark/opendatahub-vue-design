<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { computed } from 'vue'
import { focusRing, touchTarget } from '../../../utils/classes'

const props = withDefaults(
  defineProps<{
    /** Total number of pages; the page buttons collapse to the ends and the current neighbours when it is large. */
    pageCount: number
    /** Accessible name of the navigation landmark; pass a translation. */
    label?: string
    /** Accessible name of the previous arrow button; pass a translation. */
    previousLabel?: string
    /** Accessible name of the next arrow button; pass a translation. */
    nextLabel?: string
    /** Accessible name of a page-number button, whose visible text is only the number; a function so a translation can place the number. */
    pageLabel?: (page: number) => string
  }>(),
  { label: 'Pagination', previousLabel: 'Previous page', nextLabel: 'Next page', pageLabel: (page: number) => `Page ${page}` },
)

/** Current page, 1-based; the arrows and number buttons change it, and the arrows disable at the ends. */
const page = defineModel<number>('page', { default: 1 })

defineSlots<{
  /** Summary text on the left, such as "Showing 1-20 of 134"; it is not announced as a live region. */
  default?: () => unknown
}>()

// First, last and the neighbours of the current page; gaps collapse to an ellipsis.
const items = computed<(number | 'gap')[]>(() => {
  const keep = new Set([1, props.pageCount, page.value - 1, page.value, page.value + 1])
  const pages = [...keep].filter((n) => n >= 1 && n <= props.pageCount).sort((a, b) => a - b)
  return pages.flatMap((n, i) => (i > 0 && n - (pages[i - 1] ?? n) > 1 ? ['gap' as const, n] : [n]))
})

const buttonClasses = [
  'inline-flex size-7 items-center justify-center rounded-control border text-body-sm transition-colors disabled:pointer-events-none disabled:opacity-40',
  focusRing,
  touchTarget,
]
</script>

<template>
  <nav
    :aria-label="label"
    class="flex items-center justify-between gap-4"
  >
    <p class="text-body-sm text-ink-muted">
      <slot />
    </p>
    <ul class="flex items-center gap-1.5">
      <li>
        <button
          type="button"
          :aria-label="previousLabel"
          :disabled="page <= 1"
          :class="[buttonClasses, 'border-line hover:bg-surface-muted']"
          @click="page -= 1"
        >
          <ChevronLeft
            class="size-4"
            aria-hidden="true"
          />
        </button>
      </li>
      <li
        v-for="(item, index) in items"
        :key="item === 'gap' ? `gap-${index}` : item"
      >
        <span
          v-if="item === 'gap'"
          class="inline-flex size-7 items-center justify-center text-body-sm text-ink-muted"
          aria-hidden="true"
        >…</span>
        <button
          v-else
          type="button"
          :aria-current="item === page ? 'page' : undefined"
          :aria-label="pageLabel(item)"
          :class="[
            buttonClasses,
            item === page ? 'border-ink font-bold' : 'border-line hover:bg-surface-muted',
          ]"
          @click="page = item"
        >
          {{ item }}
        </button>
      </li>
      <li>
        <button
          type="button"
          :aria-label="nextLabel"
          :disabled="page >= pageCount"
          :class="[buttonClasses, 'border-line hover:bg-surface-muted']"
          @click="page += 1"
        >
          <ChevronRight
            class="size-4"
            aria-hidden="true"
          />
        </button>
      </li>
    </ul>
  </nav>
</template>
