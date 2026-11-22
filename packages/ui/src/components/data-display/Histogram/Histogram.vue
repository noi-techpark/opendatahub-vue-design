<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** One value per bar; heights are relative to the largest. */
    values: number[]
    /** Chart height: `sm` is an inline sparkline for table rows, `lg` a standalone chart. */
    size?: 'sm' | 'md' | 'lg'
    /** Accessible description; without it the chart is decorative. */
    label?: string
  }>(),
  { size: 'sm' },
)

const peak = computed(() => Math.max(1, ...props.values))
const heights: Record<'sm' | 'md' | 'lg', string> = { sm: 'h-[26px]', md: 'h-12', lg: 'h-[84px]' }
</script>

<template>
  <div
    :class="['flex items-end gap-px', heights[size]]"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : true"
  >
    <span
      v-for="(value, index) in values"
      :key="index"
      class="min-w-px flex-1 rounded-t-inner bg-ink-muted"
      :style="{ height: `${Math.max(4, (value / peak) * 100)}%` }"
    />
  </div>
</template>
