<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Check } from '@lucide/vue'
import { useId } from 'vue'

withDefaults(
  defineProps<{
    /** Plain-text label; use the default slot instead for rich content such as links. */
    label?: string
    /** Small figure right-aligned on the label row, such as the number of matching results. */
    count?: number | string
    /** Helper text under the label, linked to the input through `aria-describedby`. */
    description?: string
    /** Dims the row and blocks interaction; the checked state is preserved. */
    disabled?: boolean
    /** Bolds the label while checked, as the filter lists do. */
    emphasizeChecked?: boolean
  }>(),
  { emphasizeChecked: true },
)

/** Checked state; two-way bound with `v-model`. */
const model = defineModel<boolean>({ default: false })

defineSlots<{
  /** Small glyph between the box and the label, e.g. a file-type or brand icon; decorative, hidden from assistive tech. */
  icon?: () => unknown
  /** Rich label content such as links; replaces the `label` text. */
  default?: () => unknown
}>()
const descriptionId = useId()
</script>

<template>
  <label
    :class="[
      'flex items-start gap-2.5 text-body pointer-coarse:min-h-touch pointer-coarse:py-2.5',
      disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
    ]"
  >
    <input
      v-model="model"
      type="checkbox"
      class="peer sr-only"
      :disabled="disabled"
      :aria-describedby="description ? descriptionId : undefined"
    >
    <span
      :class="[
        'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-inner border-1.5 transition-colors',
        'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus',
        model ? 'border-ink bg-ink text-primary-on' : 'border-ink-subtle bg-surface',
      ]"
      aria-hidden="true"
    >
      <Check
        v-if="model"
        class="size-3"
        :stroke-width="3"
      />
    </span>
    <span
      v-if="$slots.icon"
      class="flex size-5 shrink-0 items-center justify-center text-ink-muted [&>svg]:size-5"
      aria-hidden="true"
    >
      <slot name="icon" />
    </span>
    <span class="min-w-0 flex-1">
      <span class="flex items-baseline justify-between gap-2">
        <span :class="emphasizeChecked && model ? 'font-bold' : ''"><slot>{{ label }}</slot></span>
        <span
          v-if="count !== undefined"
          class="shrink-0 text-body-sm text-ink-muted"
        >{{ count }}</span>
      </span>
      <span
        v-if="description"
        :id="descriptionId"
        class="mt-0.5 block text-caption text-ink-muted"
      >{{ description }}</span>
    </span>
  </label>
</template>
