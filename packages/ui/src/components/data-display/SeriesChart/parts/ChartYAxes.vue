<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<!-- The gridlines and the value axes of a chart, one per unit -->
<template>
  <g v-if="first != null" class="text-caption">
    <line
      v-for="(tick, i) in first.scale.ticks"
      :key="`grid-${i}`"
      :x1="ml"
      :x2="width - mr"
      :y1="first.y(tick)"
      :y2="first.y(tick)"
      class="stroke-line"
      data-testid="series-chart-gridline"
    />
    <g v-for="axis in axes" :key="axis.unit">
      <text
        v-for="(tick, i) in axis.scale.ticks"
        :key="tick"
        :x="axis.side === 'left' ? ml - 6 : width - mr + 6"
        :y="axis.y(tick) + 4"
        :text-anchor="axis.side === 'left' ? 'end' : 'start'"
        class="fill-ink-muted"
      >
        {{ axis.labels[i] }}
      </text>
      <text
        v-if="axis.name"
        :x="axis.side === 'left' ? ml - 6 : width - mr + 6"
        :y="top - 8"
        :text-anchor="axis.side === 'left' ? 'end' : 'start'"
        class="fill-ink text-2xs font-semibold"
        data-testid="series-chart-unit"
      >
        {{ axis.name }}
      </text>
    </g>
  </g>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ChartLayout } from '../composables/useChartLayout'

const props = defineProps<{
  axes: ChartLayout['axes']['value']
  width: number
  top: number
  ml: number
  mr: number
}>()

// The first axis, the left one, owns the gridlines the others line up with
const first = computed(() => props.axes[0])
</script>
