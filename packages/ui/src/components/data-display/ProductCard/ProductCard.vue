<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Star } from '@lucide/vue'
import { stretchedLink } from '../../../utils/classes'
import SmartLink from '../../actions/SmartLink/SmartLink.vue'

defineProps<{
  /** Name of the product; it is the card's only link, stretched over the whole card. */
  title: string
  /** Destination of the card; routed through the app's link component when internal. */
  href: string
  /** Short pitch under the title. */
  description?: string
  /** Label of the placeholder shown until a preview image is given, e.g. "Web component". */
  mediaLabel?: string
  /** Rating with its count, e.g. "4.5 (36 reviews)". */
  rating?: string
  /** Usage figure shown beside the rating, e.g. "1.2k installs". */
  usage?: string
  /** Opens the link in a new tab, for products hosted outside the platform. */
  external?: boolean
}>()

defineSlots<{
  /** Preview image or illustration filling the top band; replaces the `mediaLabel` placeholder. */
  media?: () => unknown
}>()
</script>

<template>
  <article class="relative flex h-full flex-col overflow-hidden rounded-control border border-line bg-surface transition-colors hover:border-line-strong">
    <div class="flex h-[98px] items-center justify-center bg-surface-muted text-caption uppercase tracking-widest text-ink-subtle">
      <slot name="media">
        {{ mediaLabel }}
      </slot>
    </div>
    <div class="flex flex-1 flex-col p-5">
      <h3 class="text-body-lg font-bold">
        <SmartLink
          :href="href"
          :target="external ? '_blank' : undefined"
          :class="stretchedLink"
        >{{ title }}</SmartLink>
      </h3>
      <p
        v-if="description"
        class="mt-1 text-body text-ink-muted"
      >
        {{ description }}
      </p>
      <p
        v-if="rating || usage"
        class="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 text-body-sm"
      >
        <span
          v-if="rating"
          class="inline-flex items-center gap-1.5"
        >
          <Star
            class="size-[18px]"
            aria-hidden="true"
          />
          {{ rating }}
        </span>
        <span
          v-if="usage"
          class="text-ink-muted"
        >{{ usage }}</span>
      </p>
    </div>
  </article>
</template>
