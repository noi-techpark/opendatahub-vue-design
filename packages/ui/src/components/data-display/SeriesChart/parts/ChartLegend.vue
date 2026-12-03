<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<!-- An entry that does not fit a line wraps, its name first: nothing is cut
and nothing runs past the chart's edge. When asked, an entry ends with the
latest value and, in a wide chart, the range of values. Each entry hides or shows its series
and, pointed at or focused, singles its line out. A long legend scrolls and
can be searched -->
<template>
  <div class="flex min-w-0 flex-col gap-1 text-body-sm">
    <input
      v-if="long"
      v-model="query"
      type="search"
      class="h-8 w-full max-w-xs rounded-inner border border-line bg-surface px-2 text-body-sm"
      :placeholder="labels.filter"
      :aria-label="labels.filter"
      data-testid="chart-legend-filter"
    />
    <ul
      class="flex flex-wrap gap-x-4 gap-y-1"
      :class="{ 'max-h-32 overflow-y-auto overscroll-contain': long }"
      :aria-label="labels.legend"
      data-testid="chart-legend"
    >
      <li
        v-for="entry in found"
        :key="entry.key"
        class="flex max-w-full min-w-0"
        :title="entry.text.title"
        data-testid="chart-legend-item"
      >
        <button
          type="button"
          class="flex max-w-full min-w-0 flex-wrap items-center gap-x-1.5 rounded-inner text-left"
          :class="[focusRing, { 'line-through opacity-40': hidden.has(entry.key) }]"
          :aria-pressed="!hidden.has(entry.key)"
          data-testid="chart-legend-toggle"
          @click="emit('toggle', entry.key)"
          @pointerenter="emit('highlight', entry.key)"
          @pointerleave="emit('highlight', undefined)"
          @focus="emit('highlight', entry.key)"
          @blur="emit('highlight', undefined)"
        >
          <SeriesSwatch :kind="entry.kind" :look="entry.style" />
          <b class="min-w-0 font-semibold break-words">{{ entry.text.label }}</b>
          <span v-if="entry.text.detail" class="min-w-0 break-words text-ink-muted" data-testid="chart-legend-detail"
            >· {{ entry.text.detail }}</span
          >
          <span v-if="entry.text.unit" class="text-ink-muted" data-testid="chart-legend-unit">· {{ entry.text.unit }}</span>
          <b v-if="entry.values" class="font-bold tabular-nums" data-testid="chart-legend-latest">{{ entry.values.latest }}</b>
          <span v-if="wide && entry.values?.range" class="text-caption text-ink-muted tabular-nums" data-testid="chart-legend-range">{{
            entry.values.range
          }}</span>
        </button>
      </li>
    </ul>
    <p v-if="long && found.length === 0" class="text-caption text-ink-muted" data-testid="chart-legend-none">
      {{ labels.none }}
    </p>
    <p v-if="hidden.size > 0" class="flex flex-wrap items-center gap-2 text-caption text-ink-muted" data-testid="chart-legend-shown">
      {{ labels.shown }}
      <button type="button" class="rounded-inner underline" :class="focusRing" data-testid="chart-legend-show-all" @click="emit('showAll')">
        {{ labels.showAll }}
      </button>
    </p>
    <p v-if="readout" class="flex flex-wrap items-center gap-x-3 gap-y-0.5" :class="fill ? 'min-h-10' : 'min-h-5'" aria-hidden="true" data-testid="chart-readout">
      <template v-if="time != null">
        <b class="font-semibold tabular-nums">{{ time }}</b>
        <span v-for="entry in readoutEntries ?? entries" :key="entry.key" class="flex items-center gap-1 tabular-nums" data-testid="chart-readout-value">
          <SeriesSwatch :kind="entry.kind" :look="entry.style" />{{ readings[entry.key] }}
        </span>
        <span v-if="more" class="text-ink-muted">{{ more }}</span>
      </template>
      <span v-else class="text-ink-muted">{{ hint }}</span>
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { focusRing } from '../../../../utils/classes'
import SeriesSwatch from '../../SeriesSwatch/SeriesSwatch.vue'
import type { LegendEntry } from '../model/entries'
import { LEGEND_LONG_FROM } from '../model/entries'

const props = withDefaults(
  defineProps<{
    entries: LegendEntry[]
    // Keys of the series hidden from the plot
    hidden?: ReadonlySet<string>
    // Keeps the line of values two lines high, so a plot filling its container does not rescale as a reading comes and goes
    fill?: boolean
    // Whether the chart is wide enough for an entry to show the range of values besides the latest
    wide?: boolean
    // Whether there is a plot to read
    readout: boolean
    // The series the line of values reads, all when unset, and the text
    // that counts the others
    readoutEntries?: LegendEntry[]
    more?: string
    // Value under the cursor per series key, formatted
    readings?: Record<string, string>
    // The cursor time, formatted; the hint without it
    time?: string
    // Told while no moment is read
    hint: string
    labels: { legend: string; filter: string; none: string; shown: string; showAll: string }
  }>(),
  { hidden: () => new Set<string>(), wide: false, fill: false, readoutEntries: undefined, more: undefined, readings: () => ({}), time: undefined },
)

const emit = defineEmits<{ toggle: [key: string]; highlight: [key: string | undefined]; showAll: [] }>()

const query = ref('')

const long = computed(() => props.entries.length >= LEGEND_LONG_FROM)

const found = computed(() => {
  const term = query.value.trim().toLocaleLowerCase()
  if (!long.value || term === '') return props.entries
  return props.entries.filter((entry) => entry.text.title.toLocaleLowerCase().includes(term))
})
</script>
