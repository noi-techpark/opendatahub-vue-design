<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
defineProps<{
  /** Dataset name, rendered as the page's `h1`. */
  title: string
  /** Short summary under the title. */
  description?: string
}>()

defineSlots<{
  /** Trail above the header, e.g. a Breadcrumb; omitted when empty. */
  breadcrumb?: () => unknown
  /** Tags above the title: access, lifecycle, real-time, domain. */
  badges?: () => unknown
  /** Bookmark, notifications, request access. */
  actions?: () => unknown
  /** Lines under the description: update time, sources, distribution summary. */
  default?: () => unknown
}>()
</script>

<template>
  <header class="border-b border-line pb-6 sm:pb-8">
    <div
      v-if="$slots.breadcrumb"
      class="mb-4 text-caption text-ink-muted"
    >
      <slot name="breadcrumb" />
    </div>
    <div class="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
      <div class="min-w-0 flex-1">
        <div
          v-if="$slots.badges"
          class="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2"
        >
          <slot name="badges" />
        </div>
        <h1 class="text-title sm:text-display">
          {{ title }}
        </h1>
        <p
          v-if="description"
          class="mt-3 max-w-measure text-body-lg text-ink-muted sm:text-heading sm:font-normal"
        >
          {{ description }}
        </p>
        <div
          v-if="$slots.default"
          class="mt-4 flex flex-col gap-3 text-body text-ink-muted"
        >
          <slot />
        </div>
      </div>
      <div
        v-if="$slots.actions"
        class="flex shrink-0 flex-wrap items-start gap-3"
      >
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>
