<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { container } from '../../../utils/classes'

export interface Stat {
  /** The figure, already formatted ("240+", "27"); drawn large above the label. */
  value: string
  /** Short caption under the figure ("datasets"); also the list key, so it must be unique. */
  label: string
}

defineProps<{
  /** Heading at the start of the band, also the section's accessible name; a newline breaks the line. */
  title: string
  /** Figures shown beside the title, four per row on large screens; labels must be unique. */
  stats: Stat[]
}>()
</script>

<template>
  <section
    :aria-label="title"
    class="bg-primary text-primary-on"
  >
    <div :class="[container, 'flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:gap-0 lg:py-10']">
      <h2 class="whitespace-pre-line text-title-md leading-6 lg:w-[282px] lg:shrink-0">
        {{ title }}
      </h2>
      <dl class="grid flex-1 grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4 lg:gap-x-0">
        <div
          v-for="stat in stats"
          :key="stat.label"
          class="flex flex-col-reverse border-l-2 border-primary-on pl-4 lg:pl-[27px]"
        >
          <dt class="mt-1 text-ui">
            {{ stat.label }}
          </dt>
          <dd class="text-stat">
            {{ stat.value }}
          </dd>
        </div>
      </dl>
    </div>
  </section>
</template>
