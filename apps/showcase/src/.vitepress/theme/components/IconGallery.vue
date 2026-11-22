<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { iconNames, icons } from 'virtual:foundations'

const registry = icons as Record<string, object>
</script>

<template>
  <div
    role="list"
    class="grid grid-cols-2 gap-2 sm:grid-cols-3"
  >
    <div
      v-for="name in iconNames"
      :key="name"
      role="listitem"
      class="flex items-center gap-2 rounded-control border border-solid border-line px-3 py-2"
    >
      <component
        :is="registry[name]"
        class="size-5 shrink-0 text-ink"
        aria-hidden="true"
      />
      <span class="min-w-0 break-all font-mono text-caption text-ink-muted">{{ name }}</span>
    </div>
  </div>
</template>
