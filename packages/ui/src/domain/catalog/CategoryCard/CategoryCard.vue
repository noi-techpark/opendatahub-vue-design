<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
import { computed } from 'vue'
import { stretchedLink } from '../../../utils/classes'
import SmartLink from '../../../components/actions/SmartLink/SmartLink.vue'

export interface CategoryExample {
  /** Dataset name shown in the examples list; also its key, so keep it unique within the card. */
  label: string
  /** Name of another category that holds the same dataset. */
  alsoIn?: string
}

const props = withDefaults(
  defineProps<{
    /** Category name; it is the link text, and its first two characters feed the badge when `abbreviation` is not set. */
    title: string
    /** Destination of the card; the whole card is clickable through the title link. */
    href: string
    /** The dataspace the category sits under, shown top right. */
    dataspace: string
    /** Pre-formatted size line under the title, e.g. "98 datasets"; hidden when empty. */
    countLabel?: string
    /** Sample datasets listed under a divider; the list is omitted when empty. */
    examples?: CategoryExample[]
    /** Text of the square badge; use it when the first two letters of the title make a poor monogram. */
    abbreviation?: string
    /** Decorative call to action at the card foot; the title link is the real target, so this is hidden from assistive technology. */
    openLabel?: string
    /** Prefix of the chip shown on an example that also belongs to another category; pass a translation. */
    alsoInLabel?: string
    /** Accessible name of the examples list; pass a translation. */
    examplesLabel?: string
  }>(),
  {
    examples: () => [],
    openLabel: 'Open category',
    alsoInLabel: 'Also in',
    examplesLabel: 'Example datasets',
  },
)

const badge = computed(() => props.abbreviation ?? props.title.slice(0, 2))
</script>

<template>
  <article class="relative flex h-full flex-col rounded-control border border-line bg-surface p-5 transition-colors hover:border-line-strong">
    <div class="flex items-center justify-between gap-3">
      <span
        class="inline-flex size-9 items-center justify-center rounded-control bg-surface-muted text-body-lg font-bold"
        aria-hidden="true"
      >{{ badge }}</span>
      <p class="text-eyebrow uppercase text-ink-muted">
        {{ dataspace }}
      </p>
    </div>

    <h3 class="mt-3.5 text-title-md">
      <SmartLink
        :href="href"
        :class="stretchedLink"
      >{{ title }}</SmartLink>
    </h3>
    <p
      v-if="countLabel"
      class="text-body text-ink-muted"
    >
      {{ countLabel }}
    </p>

    <ul
      v-if="examples.length"
      :aria-label="examplesLabel"
      class="mt-3.5 flex flex-col gap-1.5 border-t border-line pt-3.5 text-body"
    >
      <li
        v-for="example in examples"
        :key="example.label"
        class="flex min-h-[21.5px] items-center justify-between gap-3"
      >
        <span class="min-w-0">{{ example.label }}</span>
        <span
          v-if="example.alsoIn"
          class="shrink-0 rounded-control border border-line-strong/40 px-1.5 py-px text-caption text-ink-muted"
        >{{ alsoInLabel }} {{ example.alsoIn }}</span>
      </li>
    </ul>

    <p
      class="mt-auto inline-flex items-center gap-1.5 pt-5 text-body font-bold"
      aria-hidden="true"
    >
      {{ openLabel }}
      <ArrowRight class="size-3.5" />
    </p>
  </article>
</template>
