<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  text: string
  /** Marked wherever it occurs in `text`, ignoring case; nothing is marked when it is empty. */
  needle: string
}>()

interface Part {
  text: string
  match: boolean
}

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Matching the original text with a case-insensitive pattern keeps offsets right where lowercasing would change a string's length.
const parts = computed<Part[]>(() => {
  const needle = props.needle.trim()
  if (!needle) return [{ text: props.text, match: false }]
  const out: Part[] = []
  let from = 0
  for (const found of props.text.matchAll(new RegExp(escape(needle), 'giu'))) {
    if (found.index > from) out.push({ text: props.text.slice(from, found.index), match: false })
    out.push({ text: found[0], match: true })
    from = found.index + found[0].length
  }
  if (from < props.text.length) out.push({ text: props.text.slice(from), match: false })
  return out
})
</script>

<template>
  <template
    v-for="(part, index) in parts"
    :key="index"
  >
    <mark
      v-if="part.match"
      class="rounded-inner bg-environment/40 text-inherit"
    >{{ part.text }}</mark>
    <template v-else>{{ part.text }}</template>
  </template>
</template>
