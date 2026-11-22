<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { colors } from 'virtual:foundations'
</script>

<template>
  <div
    v-for="group in colors.groups"
    :key="group.title"
    class="mb-8"
  >
    <h3 class="!mt-6 text-heading">
      {{ group.title }}
    </h3>
    <div role="list" class="mt-3 grid gap-3">
      <div
        v-for="token in group.tokens"
        :key="token.variable"
        role="listitem"
        class="flex overflow-hidden rounded-control border border-solid border-line"
      >
        <span
          class="w-20 shrink-0 border-0 border-r border-solid border-line"
          :style="{ background: `rgb(${token.rgb})` }"
          role="img"
          :aria-label="`${token.name} swatch, ${token.hex}`"
        />
        <span class="min-w-0 flex-1 px-3 py-2">
          <span class="block text-body font-bold text-ink">{{ token.name }}</span>
          <span class="block break-all font-mono text-caption text-ink-muted">{{ token.variable }}: {{ token.rgb }}</span>
          <span class="block font-mono text-caption text-ink-muted">{{ token.hex }}</span>
          <span class="mt-1 block text-body-sm text-ink-muted">{{ token.usage || '—' }}</span>
          <span class="mt-1 block font-mono text-caption text-ink-subtle">text-{{ token.name }} · bg-{{ token.name }} · border-{{ token.name }}</span>
        </span>
      </div>
    </div>
  </div>

  <details class="mt-6 rounded-control border border-line p-3 border-solid">
    <summary class="cursor-pointer text-body font-bold">
      Legacy palette
    </summary>
    <div class="mt-2 text-body-sm text-ink-muted">
      Kept so databrowser and analytics compile after switching presets. Do not use in new code.
    </div>
    <div role="list" class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
      <div
        v-for="color in colors.legacy"
        :key="color.name"
        role="listitem"
        class="flex items-center gap-2 text-body-sm"
      >
        <span
          class="size-5 shrink-0 rounded-inner border border-solid border-line"
          :style="{ background: color.value }"
        />
        <span class="min-w-0 break-all"><span class="font-bold">{{ color.name }}</span> <span class="font-mono text-ink-muted">{{ color.value }}</span></span>
      </div>
    </div>
  </details>
</template>
