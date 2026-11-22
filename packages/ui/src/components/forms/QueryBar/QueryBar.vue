<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Download, Save, Search } from '@lucide/vue'
import Button from '../../actions/Button/Button.vue'
import Select from '../Select/Select.vue'
import type { SelectOption } from '../Select/Select.vue'
import TextInput from '../TextInput/TextInput.vue'

withDefaults(
  defineProps<{
    /** Columns offered in the condition's field dropdown; `value` is what `v-model:field` receives. */
    fields: SelectOption[]
    /** Comparison operators offered in the condition's operator dropdown, e.g. equals or contains. */
    operators: SelectOption[]
    /** Hint inside the free-text search box. */
    searchPlaceholder?: string
    /** Accessible name of the free-text search box, which has no visible label; pass a translation. */
    searchLabel?: string
    /** Lead-in word before the condition controls; pass a translation. */
    whereLabel?: string
    /** Accessible name of the field dropdown; pass a translation. */
    fieldLabel?: string
    /** Accessible name of the operator dropdown; pass a translation. */
    operatorLabel?: string
    /** Accessible name of the condition's value input, which has no visible label; pass a translation. */
    valueLabel?: string
    /** Text of the dashed button that requests another condition row; pass a translation. */
    addConditionLabel?: string
    /** Text of the submit button; pass a translation. */
    runLabel?: string
    /** Text of the export button; pass a translation. */
    exportLabel?: string
    /** Text of the button that saves the current query; pass a translation. */
    saveLabel?: string
  }>(),
  {
    searchPlaceholder: 'Search in all fields …',
    searchLabel: 'Search',
    fieldLabel: 'Field',
    operatorLabel: 'Operator',
    valueLabel: 'Value',
    whereLabel: 'Where',
    addConditionLabel: '+ Condition',
    runLabel: 'Run',
    exportLabel: 'Export CSV',
    saveLabel: 'Save this query',
  },
)

defineEmits<{
  /** Fires when the Run button is clicked or the form is submitted with Enter; read the current models for the query. */
  run: []
  /** Fires when the export button is clicked; the bar does not produce the file itself. */
  export: []
  /** Fires when the save button is clicked, to persist the current query. */
  save: []
  /** Fires when the add-condition button is clicked; the bar renders a single condition, so the parent decides what a new one means. */
  'add-condition': []
}>()

/** Free-text query searched across all fields, independent of the condition. */
const search = defineModel<string>('search', { default: '' })
/** `value` of the selected field option for the condition. */
const field = defineModel<string>('field')
/** `value` of the selected operator option for the condition. */
const operator = defineModel<string>('operator')
/** Right-hand operand of the condition, as typed text. */
const value = defineModel<string>('value', { default: '' })
</script>

<template>
  <form
    class="flex flex-wrap items-center gap-3"
    role="search"
    @submit.prevent="$emit('run')"
  >
    <div class="min-w-[220px] flex-[1_1_260px]">
      <TextInput
        v-model="search"
        :label="searchLabel"
        hide-label
        size="lg"
        :placeholder="searchPlaceholder"
      >
        <template #leading>
          <Search />
        </template>
      </TextInput>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-ui text-ink-muted">{{ whereLabel }}</span>
      <Select
        v-model="field"
        :label="fieldLabel"
        :options="fields"
        class="font-mono"
      />
      <Select
        v-model="operator"
        :label="operatorLabel"
        :options="operators"
      />
      <div class="w-36">
        <TextInput
          v-model="value"
          :label="valueLabel"
          hide-label
          class="font-mono"
        />
      </div>
      <Button
        class="border-dashed"
        @click="$emit('add-condition')"
      >
        {{ addConditionLabel }}
      </Button>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <Button
        variant="accent"
        type="submit"
      >
        {{ runLabel }}
      </Button>
      <Button @click="$emit('export')">
        {{ exportLabel }}
        <template #trailing>
          <Download
            class="size-4"
            aria-hidden="true"
          />
        </template>
      </Button>
      <Button
        variant="accent-outline"
        @click="$emit('save')"
      >
        <template #leading>
          <Save
            class="size-4"
            aria-hidden="true"
          />
        </template>
        {{ saveLabel }}
      </Button>
    </div>
  </form>
</template>
