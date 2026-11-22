<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
// The pin of the Open Data Hub map: shape, shadow, coloured disc with the kind's letter and white
// count patch as in the databrowser's MarkerIcon (69x76). Colours come from tokens, the disc from the kind.
defineProps<{
  /** Number in the white patch under the disc: the places a cluster holds, 1 for a single place. */
  count: number
  /** Letter or two in the disc; none for a cluster of mixed kinds. */
  initial?: string
  /** CSS colour of the disc; the `map-pin` token when empty. */
  color?: string
  /** Greys the pin out, for places that are not the subject of the current selection. */
  dimmed?: boolean
  /** Outlines the pin in its own colour and saturates it, as the selected pin of the databrowser. */
  active?: boolean
}>()
</script>

<template>
  <svg
    width="69"
    height="76"
    viewBox="0 0 69 76"
    fill="none"
    aria-hidden="true"
    focusable="false"
    :class="['pointer-events-none block', dimmed ? 'text-map-pin-dimmed' : 'text-map-pin']"
    :style="{ color: dimmed ? undefined : color, filter: `drop-shadow(0 4px 2px rgb(0 0 0 / 0.25))${active ? ' saturate(2)' : ''}` }"
  >
    <path
      d="M54.8432 53.2249C61.0773 47.6404 65 39.5283 65 30.5C65 13.6553 51.3447 0 34.5 0C17.6553 0 4 13.6553 4 30.5C4 39.5283 7.92275 47.6404 14.1568 53.2249C14.1776 53.246 14.1984 53.2669 14.2194 53.2879L24.591 63.6595C30.0636 69.1321 38.9364 69.1321 44.409 63.6595L54.7806 53.2879C54.8016 53.2669 54.8224 53.246 54.8432 53.2249Z"
      :class="['pointer-events-auto cursor-pointer fill-surface group-focus-visible:stroke-focus group-focus-visible:stroke-[3]', active ? 'stroke-current stroke-1' : '']"
    />
    <path
      d="M59.4324 30.7162C59.4324 44.3666 48.3666 55.4324 34.7162 55.4324C21.0658 55.4324 10 44.3666 10 30.7162C10 17.0658 21.0658 6 34.7162 6C48.3666 6 59.4324 17.0658 59.4324 30.7162Z"
      fill="currentColor"
    />
    <text
      v-if="initial"
      x="50%"
      y="33%"
      dominant-baseline="middle"
      text-anchor="middle"
      class="fill-ink text-title-sm"
    >{{ initial }}</text>
    <path
      d="M23.5 55.5L11.5 43.5L9.5 39.5H60.5L59.5 43L52.5 53.5L45 56.5L31 58L23.5 55.5Z"
      class="fill-surface"
    />
    <text
      x="50%"
      y="65%"
      dominant-baseline="middle"
      text-anchor="middle"
      class="fill-ink text-2xs"
    >{{ count }}</text>
  </svg>
</template>
