<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<!-- An entry that does not fit a line wraps, its name first: nothing is cut
and nothing runs past the chart's edge -->
<template>
  <div class="flex min-w-0 flex-col gap-1 text-body-sm">
    <ul class="flex flex-wrap gap-x-4 gap-y-1" data-testid="chart-legend">
      <li
        v-for="entry in entries"
        :key="entry.key"
        class="flex max-w-full min-w-0 flex-wrap items-center gap-x-1.5"
        :title="entry.text.title"
        data-testid="chart-legend-item"
      >
        <SeriesSwatch :kind="entry.kind" :look="entry.style" />
        <b class="min-w-0 font-semibold break-words">{{ entry.text.label }}</b>
        <span v-if="entry.text.detail" class="min-w-0 break-words text-ink-muted" data-testid="chart-legend-detail"
          >· {{ entry.text.detail }}</span
        >
        <span v-if="entry.text.unit" class="text-ink-muted" data-testid="chart-legend-unit">· {{ entry.text.unit }}</span>
      </li>
    </ul>
    <p v-if="readout" class="flex min-h-5 flex-wrap items-center gap-x-3 gap-y-0.5" aria-hidden="true" data-testid="chart-readout">
      <template v-if="time != null">
        <b class="font-semibold tabular-nums">{{ time }}</b>
        <span v-for="entry in entries" :key="entry.key" class="flex items-center gap-1 tabular-nums" data-testid="chart-readout-value">
          <SeriesSwatch :kind="entry.kind" :look="entry.style" />{{ readings[entry.key] }}
        </span>
      </template>
      <span v-else class="text-ink-muted">{{ hint }}</span>
    </p>
  </div>
</template>

<script setup lang="ts">
import SeriesSwatch from '../../SeriesSwatch/SeriesSwatch.vue'
import type { LegendEntry } from '../model/entries'

withDefaults(
  defineProps<{
    entries: LegendEntry[]
    // Whether there is a plot to read
    readout: boolean
    // Value under the cursor per series key, formatted
    readings?: Record<string, string>
    // The cursor time, formatted; the hint without it
    time?: string
    // Told while no moment is read
    hint: string
  }>(),
  { readings: () => ({}), time: undefined },
)
</script>
