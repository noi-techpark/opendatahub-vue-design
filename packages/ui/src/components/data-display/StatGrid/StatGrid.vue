<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
export interface StatItem {
  /** The figure, already formatted ("240+", "1.2k"); drawn large above the label. */
  value: string
  /** Short caption under the figure ("datasets"); also the list key, so it must be unique. */
  label: string
}

defineProps<{
  /** Value and label pairs laid out two per row; the label is the item key and must be unique. */
  items: StatItem[]
}>()
</script>

<template>
  <dl class="grid grid-cols-2 gap-x-4 gap-y-3.5">
    <div
      v-for="item in items"
      :key="item.label"
      class="flex flex-col-reverse justify-end"
    >
      <dt class="text-body-sm text-ink-muted">
        {{ item.label }}
      </dt>
      <dd class="text-kpi">
        {{ item.value }}
      </dd>
    </div>
  </dl>
</template>
