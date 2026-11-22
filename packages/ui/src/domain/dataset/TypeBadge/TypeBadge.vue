<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  /** Data type as the schema names it: `string`, `number`, `integer`, `timestamp`, … */
  type: string
}>()

// The palette has no per-type hues beyond these two; other types stay neutral.
const classes = computed(() => {
  if (props.type.startsWith('string')) return 'bg-success-soft text-success'
  if (props.type.startsWith('number') || props.type.startsWith('integer')) return 'bg-warning-soft text-warning'
  return 'bg-surface-muted text-ink-muted'
})
</script>

<template>
  <span :class="['inline-flex items-center rounded-inner px-1.5 py-px text-caption', classes]">{{ type }}</span>
</template>
