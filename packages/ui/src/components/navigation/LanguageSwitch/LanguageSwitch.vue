<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import type { SelectOption } from '../../forms/Select/Select.vue'
import Select from '../../forms/Select/Select.vue'

defineProps<{
  /** Accessible name of the control; pass a translation. */
  label: string
  /** The languages on offer, in display order; labels are the language names in their own language. */
  options: SelectOption[]
}>()

/** `value` of the chosen language; bind with `v-model`. */
const model = defineModel<string>()
</script>

<template>
  <Select
    v-model="model"
    :label="label"
    :options="options"
  />
</template>
