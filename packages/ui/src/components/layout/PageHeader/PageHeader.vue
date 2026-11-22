<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
defineProps<{
  /** Page heading; the heading level follows `level`. */
  title: string
  /** Muted number after the title, e.g. the size of a list. */
  count?: number | string
  /** Intro paragraph under the heading, capped at the prose measure. */
  description?: string
  /** Renders the title as the page's level 1 heading; set false when a parent already has one. */
  level?: 1 | 2
}>()

defineSlots<{
  /** Primary page actions aligned to the end of the title row; wraps below the title on narrow screens. */
  actions?: () => unknown
  /** Navigation trail above the title, typically a breadcrumb component. */
  breadcrumb?: () => unknown
}>()
</script>

<template>
  <header>
    <div
      v-if="$slots.breadcrumb"
      class="mb-5 text-caption text-ink-muted"
    >
      <slot name="breadcrumb" />
    </div>
    <div class="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <component
        :is="`h${level ?? 1}`"
        class="min-w-0 text-title leading-snug sm:text-title-xl"
      >
        {{ title }}
        <span
          v-if="count !== undefined"
          class="text-heading font-normal text-ink-muted"
        >{{ count }}</span>
      </component>
      <div
        v-if="$slots.actions"
        class="flex shrink-0 flex-wrap items-center gap-3"
      >
        <slot name="actions" />
      </div>
    </div>
    <p
      v-if="description"
      class="mt-4 max-w-measure text-body-lg text-ink-muted"
    >
      {{ description }}
    </p>
  </header>
</template>
