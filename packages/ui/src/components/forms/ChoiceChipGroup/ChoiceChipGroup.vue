<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'
import { focusRing, touchTarget } from '../../../utils/classes'

export interface ChoiceChipOption {
  /** Identifier written to the model when the pill is picked. */
  value: string
  /** Visible text of the pill. */
  label: string
  /** Makes this one pill unselectable while the others stay usable. */
  disabled?: boolean
}

defineProps<{
  /** Pills in display order; the model holds the `value` of the selected one. */
  options: ChoiceChipOption[]
  /** Accessible name of the group; give this or `labelledby`, since a radio group without a name is announced without context. */
  label?: string
  /** Id of a visible element that names the group, used instead of `label`. */
  labelledby?: string
  /** Disables every pill. */
  disabled?: boolean
}>()

/** `value` of the selected pill, or undefined while nothing is chosen. A choice cannot be cleared by the user. */
const model = defineModel<string | undefined>()
</script>

<template>
  <RadioGroupRoot
    v-model="model"
    :aria-label="label"
    :aria-labelledby="labelledby"
    :disabled="disabled"
    class="flex flex-wrap gap-2"
  >
    <RadioGroupItem
      v-for="option in options"
      :key="option.value"
      :value="option.value"
      :disabled="option.disabled"
      :class="[
        'inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full bg-surface px-[15px] text-body text-ink transition-colors disabled:pointer-events-none disabled:opacity-50',
        'border border-line data-[state=unchecked]:hover:bg-surface-muted',
        'data-[state=checked]:border-2 data-[state=checked]:border-ink data-[state=checked]:px-3.5 data-[state=checked]:font-bold',
        focusRing,
        touchTarget,
      ]"
    >
      {{ option.label }}
    </RadioGroupItem>
  </RadioGroupRoot>
</template>
