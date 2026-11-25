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
    /** What the button is for, in a sentence or two above it; the widget frame carries the title. */
    description?: string
    /** Muted line under the button, such as the table it opens. */
    note?: string
    /** Marks the destination as another site: an arrow after the label, and it opens in a new tab. */
    external?: boolean
  }>(),
  { external: true },
)
</script>

<template>
  <div class="flex h-full min-h-0 flex-col gap-3 p-4">
    <p
      v-if="description"
      class="min-w-0 whitespace-pre-line break-words text-body"
    >
      {{ description }}
    </p>
    <div :class="description ? 'mt-auto' : ''">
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
