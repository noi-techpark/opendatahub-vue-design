<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed, useId } from 'vue'

const props = defineProps<{
  /** Radios share a group through `name`; without it arrow-key navigation would not work. */
  name: string
  /** Value written to the model when this radio is picked; unique within the group. */
  value: string
  /** Plain-text label; use the default slot instead for rich content such as links. */
  label?: string
  /** Helper text under the label, linked to the input through `aria-describedby`. */
  description?: string
  /** Dims the row and makes it unselectable. */
  disabled?: boolean
}>()

/** `value` of the selected radio in the group; each radio compares it against its own `value`. */
const model = defineModel<string>()

defineSlots<{
  /** Rich label content such as links; replaces the `label` text. */
  default?: () => unknown
}>()

const descriptionId = useId()
const checked = computed(() => model.value === props.value)
</script>

<template>
  <label
    :class="[
      'flex items-start gap-2.5 text-body pointer-coarse:min-h-touch pointer-coarse:py-2.5',
      disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
    ]"
  >
    <input
      type="radio"
      class="peer sr-only"
      :name="name"
      :value="value"
      :checked="checked"
      :disabled="disabled"
      :aria-describedby="description ? descriptionId : undefined"
      @change="model = value"
    >
    <span
      :class="[
        'mt-0.5 size-4 shrink-0 rounded-full bg-surface transition-colors',
        'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus',
        checked ? 'border-[5px] border-ink' : 'border-1.5 border-ink-subtle',
      ]"
      aria-hidden="true"
    />
    <span class="min-w-0 flex-1">
      <span :class="checked ? 'font-bold' : ''"><slot>{{ label }}</slot></span>
      <span
        v-if="description"
        :id="descriptionId"
        class="mt-0.5 block text-caption text-ink-muted"
      >{{ description }}</span>
    </span>
  </label>
</template>
