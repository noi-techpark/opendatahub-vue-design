<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
export interface FeatureItem {
  /** Short heading of the feature, drawn as an `h3`; also the list key. */
  title: string
  /** One or two sentences under the title, capped at a readable line length. */
  description: string
}

defineProps<{
  /** Up to four items fit one row on large screens; titles must be unique because they key the list. */
  items: FeatureItem[]
}>()
</script>

<template>
  <ul class="grid gap-x-3 gap-y-8 border-t border-ink pt-8 sm:grid-cols-2 lg:grid-cols-4">
    <li
      v-for="item in items"
      :key="item.title"
    >
      <h3 class="text-title-md">
        {{ item.title }}
      </h3>
      <p class="mt-2 max-w-measure text-ui text-ink-muted">
        {{ item.description }}
      </p>
    </li>
  </ul>
</template>
