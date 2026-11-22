<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed, useId } from 'vue'

const props = defineProps<{
  /** Radios share a group through `name`; without it arrow-key navigation would not work. */
  name: string
  /** Value written to the model when this card is picked; unique within the radio group. */
  value: string
  /** Bold headline of the card; it is the radio's accessible name. */
  title: string
  /** Supporting sentence under the title, linked to the radio through `aria-describedby`; leave it out with `compact`. */
  description?: string
  /** One line, no description: the Individual / Business style. */
  compact?: boolean
  /** Dims the card and makes it unselectable. */
  disabled?: boolean
}>()

/** `value` of the selected card in the group; each card compares it against its own `value`. */
const model = defineModel<string>()
const descriptionId = useId()
const checked = computed(() => model.value === props.value)
</script>

<template>
  <label
    :class="[
      'flex rounded-control border bg-surface text-ink pointer-coarse:min-h-touch',
      'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
      compact ? 'items-center gap-2.5 px-3.5 py-3' : 'items-start gap-3 p-4',
      checked ? 'border-ink ring-1 ring-inset ring-ink' : 'border-line',
      disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-ink-subtle',
    ]"
  >
    <input
      type="radio"
      class="sr-only"
      :name="name"
      :value="value"
      :checked="checked"
      :disabled="disabled"
      :aria-describedby="description ? descriptionId : undefined"
      @change="model = value"
    >
    <span
      :class="[
        'size-[18px] shrink-0 rounded-full bg-surface',
        compact ? '' : 'mt-px',
        checked ? 'border-[5px] border-ink' : 'border-1.5 border-ink-subtle',
      ]"
      aria-hidden="true"
    />
    <span class="min-w-0">
      <span :class="['block text-ui', compact ? '' : 'font-bold']">{{ title }}</span>
      <span
        v-if="description"
        :id="descriptionId"
        class="mt-0.5 block text-body text-ink-muted"
      >{{ description }}</span>
    </span>
  </label>
</template>
