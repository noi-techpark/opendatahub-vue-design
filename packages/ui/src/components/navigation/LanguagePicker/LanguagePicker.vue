<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Globe } from '@lucide/vue'
import { computed } from 'vue'
import Select from '../../forms/Select/Select.vue'

export interface LanguageOption {
  /** Language code written to the model, such as `de`. */
  value: string
  /** Name of the language in that language ("Deutsch"); shown in the list and read out by screen readers. */
  label: string
  /** Text on the closed control; the uppercased `value` when left out. */
  short?: string
}

const props = defineProps<{
  /** Accessible name of the control; pass a translation. */
  label: string
  /** The languages on offer, in display order. */
  options: LanguageOption[]
  /** Stretches the control to the width of its container, for the stacked list in the small-screen menu. */
  block?: boolean
}>()

/** `value` of the chosen language; bind with `v-model`. */
const model = defineModel<string>()

const entries = computed(() =>
  props.options.map((option) => ({ ...option, short: option.short ?? option.value.toUpperCase() })),
)
</script>

<template>
  <Select
    v-model="model"
    :label="label"
    :options="entries"
    :icon="Globe"
    :block="block"
  />
</template>
