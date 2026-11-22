<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** Interval between two updates, one bar each, in the same unit as `threshold`. */
    values: number[]
    /** Limit line drawn across the chart; bars above it turn to the danger colour. */
    threshold: number
    /** Accessible summary of what the chart shows. */
    label: string
    /** Caption under the left edge, typically the oldest sample's time. */
    startLabel?: string
    /** Caption under the right edge, typically the latest sample's time. */
    endLabel?: string
    /** Caption under the middle that names the threshold line, e.g. "limit 60 s". */
    thresholdLabel?: string
  }>(),
  { startLabel: '', endLabel: '', thresholdLabel: '' },
)

const ceiling = computed(() => Math.max(props.threshold * 1.2, ...props.values))
const thresholdBottom = computed(() => `${(props.threshold / ceiling.value) * 100}%`)
</script>

<template>
  <figure class="m-0">
    <div
      class="relative flex h-32 items-end gap-0.5"
      role="img"
      :aria-label="label"
    >
      <span
        v-for="(value, index) in values"
        :key="index"
        :class="['min-w-0 flex-1 rounded-t-inner', value > threshold ? 'bg-danger' : 'bg-accent']"
        :style="{ height: `${(value / ceiling) * 100}%` }"
      />
      <span
        class="pointer-events-none absolute inset-x-0 border-t border-ink"
        :style="{ bottom: thresholdBottom }"
        aria-hidden="true"
      />
    </div>
    <figcaption
      v-if="startLabel || endLabel || thresholdLabel"
      class="mt-2 grid grid-cols-3 text-caption text-ink-muted"
    >
      <span>{{ startLabel }}</span>
      <span class="text-center">{{ thresholdLabel }}</span>
      <span class="text-right">{{ endLabel }}</span>
    </figcaption>
  </figure>
</template>
