<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
defineSlots<{
  /** Text centred between the two rules, such as "or" between sign-in options. */
  default?: () => unknown
}>()
</script>

<template>
  <div class="flex items-center gap-2.5 text-body-sm text-ink-muted">
    <span
      class="h-px flex-1 bg-line"
      aria-hidden="true"
    />
    <span><slot /></span>
    <span
      class="h-px flex-1 bg-line"
      aria-hidden="true"
    />
  </div>
</template>
