<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from 'vue'

export type StripBlock = 'met' | 'missed'

const props = withDefaults(
  defineProps<{
    /** One block per period, in display order; `missed` blocks are drawn in the warning colour. */
    blocks: StripBlock[]
    /** Accessible summary of the strip, since colour alone carries the meaning; the count of missed blocks is appended to it. */
    label: string
    /** Text under the first block, e.g. the start of the period. */
    startLabel?: string
    /** Centred text under the strip, e.g. the overall result. */
    caption?: string
    /** Text under the last block, e.g. `Today`. */
    endLabel?: string
  }>(),
  { startLabel: '', caption: '', endLabel: '' },
)

const missed = computed(() => props.blocks.filter((b) => b === 'missed').length)
</script>

<template>
  <figure class="m-0">
    <div
      class="flex gap-[3px]"
      role="img"
      :aria-label="`${label} (${missed} of ${blocks.length})`"
    >
      <span
        v-for="(block, index) in blocks"
        :key="index"
        :class="['h-8 min-w-0 flex-1 rounded-inner', block === 'met' ? 'bg-accent' : 'bg-warning-dot']"
      />
    </div>
    <figcaption
      v-if="startLabel || caption || endLabel"
      class="mt-2 grid grid-cols-[auto_1fr_auto] gap-x-3 text-caption text-ink-muted"
    >
      <span>{{ startLabel }}</span>
      <span class="text-center">{{ caption }}</span>
      <span>{{ endLabel }}</span>
    </figcaption>
  </figure>
</template>
