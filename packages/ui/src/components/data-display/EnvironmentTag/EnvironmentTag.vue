<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
defineProps<{
  /** Visually hidden text read before the name ("Environment"), so the tag is not a bare "LOCAL"; pass a translation. */
  label?: string
}>()

defineSlots<{
  /** Name of the environment as it should read, already in capitals ("LOCAL", "TESTING"). */
  default?: () => unknown
}>()
</script>

<template>
  <span class="ml-1 inline-flex shrink-0 items-center self-center rounded-control bg-environment px-3 py-1 text-sm text-environment-on">
    <span
      v-if="label"
      class="sr-only"
    >{{ label }}: </span>
    <slot />
  </span>
</template>
