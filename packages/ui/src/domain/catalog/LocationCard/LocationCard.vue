<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { focusRing } from '../../../utils/classes'
import SmartLink from '../../../components/actions/SmartLink/SmartLink.vue'

defineProps<{
  /** Name of the place, shown as the card heading. */
  title: string
  /** Letter in the circle, naming the kind of place. */
  initial: string
  /** Municipality and size, e.g. "Bolzano - Bozen · 540 spaces". */
  meta?: string
  /** Name of the organisation or dataset the place comes from; the attribution line is hidden when empty. */
  source?: string
  /** Turns `source` into a link; ignored when `source` is empty. */
  sourceHref?: string
  /** Prefix before the source name, e.g. "From"; pass a translation. */
  sourceLabel?: string
}>()
</script>

<template>
  <article class="flex gap-3 rounded-control border border-line bg-surface p-3.5">
    <span
      class="inline-flex size-10 shrink-0 items-center justify-center rounded-full border-1.5 border-ink text-title-sm"
      aria-hidden="true"
    >{{ initial }}</span>
    <div class="min-w-0">
      <h3 class="text-ui font-bold">
        {{ title }}
      </h3>
      <p
        v-if="meta"
        class="text-body-sm text-ink-muted"
      >
        {{ meta }}
      </p>
      <p
        v-if="source"
        class="mt-1 text-caption text-ink-muted"
      >
        {{ sourceLabel ?? 'From' }}
        <SmartLink
          v-if="sourceHref"
          :href="sourceHref"
          :class="['rounded-inner text-ink underline-offset-2 hover:underline', focusRing]"
        >{{ source }}</SmartLink>
        <span
          v-else
          class="text-ink"
        >{{ source }}</span>
      </p>
    </div>
  </article>
</template>
