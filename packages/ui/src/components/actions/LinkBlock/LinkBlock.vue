<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import Button from '../Button/Button.vue'

withDefaults(
  defineProps<{
    /** What the button opens, as the person reads it: the button's visible label. */
    label: string
    /** Address of the button. Without one the button is shown disabled. */
    href?: string
    /** Optional bold line above the button. */
    title?: string
    /** Muted line under the button, such as the table it opens. */
    note?: string
    /** Marks the destination as another site: an arrow after the label, and it opens in a new tab. */
    external?: boolean
  }>(),
  { external: true },
)
</script>

<template>
  <div class="flex h-full min-h-0 flex-col justify-center gap-2 rounded-control border border-line bg-surface p-4">
    <p
      v-if="title"
      class="min-w-0 break-words text-body-lg font-bold"
    >
      {{ title }}
    </p>
    <div>
      <Button
        variant="primary"
        :href="href"
        :disabled="!href"
        :target="external ? '_blank' : undefined"
        class="max-w-full"
      >
        <span class="truncate">{{ label }}</span>
        <template
          v-if="external"
          #trailing
        >
          <ArrowUpRight
            class="size-4 shrink-0"
            aria-hidden="true"
          />
        </template>
      </Button>
    </div>
    <p
      v-if="note"
      class="min-w-0 break-words text-body-sm text-ink-muted"
    >
      {{ note }}
    </p>
  </div>
</template>
