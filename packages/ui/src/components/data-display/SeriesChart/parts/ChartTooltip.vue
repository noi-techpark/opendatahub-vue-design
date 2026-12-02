<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<!-- What a desktop reads at the cursor: the time and each series' value, or
of a crowded chart those nearest the pointer and how many more there are -->
<template>
  <div
    class="pointer-events-none absolute z-10 flex max-w-[min(20rem,65%)] flex-col gap-0.5 rounded-inner border border-line bg-surface px-2 py-1.5 text-caption shadow-md"
    :data-side="side"
    aria-hidden="true"
    data-testid="chart-tooltip"
  >
    <p class="font-semibold tabular-nums">{{ time }}</p>
    <p v-for="entry in entries" :key="entry.key" class="flex min-w-0 items-center gap-1.5" data-testid="chart-tooltip-reading">
      <SeriesSwatch :kind="entry.kind" :look="entry.style" />
      <span class="min-w-0 truncate">{{ entry.text.label }}</span>
      <span class="shrink-0 whitespace-nowrap">{{
        entry.text.detail
          ? fill(withDetail, {
              detail: entry.text.detail,
              value: readings[entry.key] ?? '–',
            })
          : fill(withValue, { value: readings[entry.key] ?? '–' })
      }}</span>
    </p>
    <p v-if="more" class="text-ink-muted" data-testid="chart-tooltip-more">{{ more }}</p>
  </div>
</template>

<script setup lang="ts">
import { fill } from '../model/text'
import SeriesSwatch from '../../SeriesSwatch/SeriesSwatch.vue'
import type { LegendEntry } from '../model/entries'

defineProps<{
  entries: LegendEntry[]
  readings: Record<string, string>
  time?: string
  side: 'left' | 'right'
  // Templates of the value after a name, with and without the station: `{detail}` and `{value}`
  withDetail: string
  withValue: string
  // Counts the series not read, when some are not
  more?: string
}>()
</script>
