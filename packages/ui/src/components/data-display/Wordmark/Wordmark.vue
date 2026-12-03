<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** The name, one entry per stacked line ("Data", "Browser"); a one-word name is a single entry. */
    lines: string[]
    /** The box is at least this many lines tall, its text centred, so names of different length line up. */
    minLines?: number
  }>(),
  { minLines: 1 },
)

// One line is 1em (leading-none); the padding and border add 8px.
const minHeight = computed(() => `calc(${props.minLines}em + 8px)`)
</script>

<template>
  <span
    class="inline-flex w-fit flex-col justify-center rounded-control border border-primary px-2 py-[3px] text-title-sm uppercase leading-none text-primary"
    :style="{ minHeight }"
  >
    <span
      v-for="line in lines"
      :key="line"
      class="block"
    >{{ line }}</span>
  </span>
</template>
