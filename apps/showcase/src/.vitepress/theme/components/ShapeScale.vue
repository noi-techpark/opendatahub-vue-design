<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
const radii = [
  { name: 'rounded-inner', value: '3px', use: 'Tags and small inner elements.', class: 'rounded-inner' },
  { name: 'rounded-control', value: '4px', use: 'Buttons, inputs, cards, tables.', class: 'rounded-control' },
  { name: 'rounded-full', value: '9999px', use: 'Pills: chips, segmented Yes/No, avatars.', class: 'rounded-full' },
]
const steps = [1, 2, 3, 4, 6, 8, 12, 16]
</script>

<template>
  <div
    role="list"
    class="grid gap-3 sm:grid-cols-3"
  >
    <div
      v-for="radius in radii"
      :key="radius.name"
      role="listitem"
      class="rounded-control border border-solid border-line p-3"
    >
      <span
        :class="['block h-16 border-1.5 border-solid border-ink bg-surface-muted', radius.class]"
        role="img"
        :aria-label="`${radius.name} sample`"
      />
      <span class="mt-2 block font-mono text-body-sm font-bold text-ink">{{ radius.name }}</span>
      <span class="block text-caption text-ink-muted">{{ radius.value }} · {{ radius.use }}</span>
    </div>
  </div>
  <h3>Spacing scale</h3>
  <div class="text-body-sm text-ink-muted">
    Tailwind's default 4px scale: <code>p-1</code> is 4px, <code>p-4</code> is 16px.
  </div>
  <div
    role="list"
    class="mt-3 space-y-1.5"
  >
    <div
      v-for="step in steps"
      :key="step"
      role="listitem"
      class="flex items-center gap-3 text-body-sm"
    >
      <span class="w-24 shrink-0 font-mono text-ink">{{ step }} · {{ step * 4 }}px</span>
      <span
        class="h-3 rounded-inner bg-accent"
        :style="{ width: `${step * 4}px` }"
      />
    </div>
  </div>
</template>
