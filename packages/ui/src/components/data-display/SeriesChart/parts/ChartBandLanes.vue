<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<!-- The lanes of a chart that draw text series as coloured spans -->
<template>
  <g v-for="lane in lanes" :key="lane.key">
    <text :x="ml" :y="lane.y - 4" class="fill-ink text-2xs font-semibold">
      {{ lane.label }}
    </text>
    <g v-for="segment in lane.segments" :key="segment.from" data-testid="series-chart-band-segment">
      <title>{{ segment.title }}</title>
      <rect :x="segment.x" :y="lane.y" :width="segment.width" :height="LANE_HEIGHT" :class="segment.tint.fill" />
      <line :x1="segment.x" :x2="segment.x" :y1="lane.y" :y2="lane.y + LANE_HEIGHT" :class="segment.tint.stroke" stroke-width="1.5" />
      <text
        v-if="segment.labelled"
        :x="segment.x + segment.width / 2"
        :y="lane.y + 14"
        text-anchor="middle"
        class="text-caption font-semibold"
        :class="segment.tint.text"
      >
        {{ segment.value }}
      </text>
    </g>
  </g>
</template>

<script setup lang="ts">
import { LANE_HEIGHT } from '../composables/useChartLayout'
import type { ChartLayout } from '../composables/useChartLayout'

defineProps<{ lanes: ChartLayout['lanes']['value']; ml: number }>()
</script>
