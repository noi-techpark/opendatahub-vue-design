<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from 'vue'
import { stretchedLink } from '../../../utils/classes'
import SmartLink from '../../../components/actions/SmartLink/SmartLink.vue'

const props = defineProps<{
  /** Category name; it is the link text, and its first two characters feed the badge when `abbreviation` is not set. */
  title: string
  /** Destination of the tile; the whole tile is clickable through the title link. */
  href: string
  /** Shown under the title, e.g. "98 datasets". */
  countLabel?: string
  /** Two letters in the badge; defaults to the start of the title. */
  abbreviation?: string
}>()

const badge = computed(() => props.abbreviation ?? props.title.slice(0, 2))
</script>

<template>
  <div class="relative flex h-full min-h-[120px] flex-col justify-between gap-6 rounded-control border border-line bg-surface p-5 transition-colors hover:border-line-strong">
    <span
      class="inline-flex size-9 items-center justify-center rounded-control bg-surface-muted text-body-lg font-bold"
      aria-hidden="true"
    >{{ badge }}</span>
    <div>
      <h3 class="text-title-sm">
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
    </div>
  </div>
</template>
