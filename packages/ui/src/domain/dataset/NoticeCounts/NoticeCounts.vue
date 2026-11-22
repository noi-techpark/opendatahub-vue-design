<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** Number of error notices; the pill turns red when above zero. */
    errors: number
    /** Number of warning notices; the pill turns amber when above zero. */
    warnings: number
    /** Number of informational notices; the pill stays neutral. */
    info: number
    /** Screen-reader names of the three counts; pass translations, since the visible text is only the letters E, W and I. Singular and plural are handled by the host. */
    labels?: { errors: string; warnings: string; info: string }
  }>(),
  { labels: () => ({ errors: 'errors', warnings: 'warnings', info: 'info notices' }) },
)

const pills = [
  { key: 'errors', letter: 'E', active: 'bg-danger-soft text-danger' },
  { key: 'warnings', letter: 'W', active: 'bg-warning-soft text-warning' },
  { key: 'info', letter: 'I', active: 'bg-surface-muted text-ink-muted' },
] as const
</script>

<template>
  <span class="inline-flex gap-1">
    <span
      v-for="pill in pills"
      :key="pill.key"
      :class="[
        'inline-flex h-6 items-center gap-1 rounded-control px-1.5 text-body-sm font-bold tracking-wide',
        props[pill.key] > 0 ? pill.active : 'bg-surface-muted text-ink-muted',
      ]"
    >
      <span aria-hidden="true">{{ props[pill.key] }} {{ pill.letter }}</span>
      <span class="sr-only">{{ props[pill.key] }} {{ labels[pill.key] }}</span>
    </span>
  </span>
</template>
