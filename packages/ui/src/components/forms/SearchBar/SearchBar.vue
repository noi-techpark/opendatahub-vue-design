<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Search } from '@lucide/vue'
import Button from '../../actions/Button/Button.vue'
import Select from '../Select/Select.vue'
import type { SelectOption } from '../Select/Select.vue'
import TextInput from '../TextInput/TextInput.vue'

withDefaults(
  defineProps<{
    /** Choices of the sort dropdown; the dropdown is not rendered when the list is empty or omitted. */
    sortOptions?: SelectOption[]
    /** Hint shown inside the empty search field; it does not replace the accessible label. */
    placeholder?: string
    /** Accessible name of the search field, which has no visible label; pass a translation. */
    inputLabel?: string
    /** Text of the submit button; pass a translation. */
    submitLabel?: string
    /** Accessible name of the sort dropdown, read by screen readers instead of the visible prefix; pass a translation. */
    sortLabel?: string
    /** Visible text in front of the selected sort option; hidden from assistive tech, so keep it short. */
    sortPrefix?: string
  }>(),
  {
    inputLabel: 'Search',
    submitLabel: 'Search',
    sortLabel: 'Sort by',
    sortPrefix: 'Sort:',
  },
)

/** Current text of the search field; updates on every keystroke, not only on submit. */
const query = defineModel<string>('query', { default: '' })
/** `value` of the chosen sort option; changing it does not submit the form. */
const sort = defineModel<string>('sort')

const emit = defineEmits<{
  /** Fires on button click or Enter in the field; payload is the current query text, which may be empty. */
  submit: [query: string]
}>()
</script>

<template>
  <form
    role="search"
    class="flex flex-wrap gap-3 sm:flex-nowrap"
    @submit.prevent="emit('submit', query)"
  >
    <div class="min-w-0 flex-1">
      <TextInput
        v-model="query"
        :label="inputLabel"
        hide-label
        size="lg"
        enterkeyhint="search"
        :placeholder="placeholder"
      >
        <template #leading>
          <Search />
        </template>
      </TextInput>
    </div>
    <Button
      type="submit"
      variant="accent"
      size="lg"
    >
      {{ submitLabel }}
    </Button>
    <div
      v-if="sortOptions?.length"
      class="w-full sm:w-auto"
    >
      <Select
        v-model="sort"
        :label="sortLabel"
        :prefix="sortPrefix"
        :options="sortOptions"
        size="lg"
        block
      />
    </div>
  </form>
</template>
