<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
// The alternative to the pins: the records in view, nearest to the middle first and capped, never
// clusters. A page puts its own search in the `header` slot, or, with the older `points`, `features`
// and `tiles` props, the map offers its own field. Part of MapView, not exported.
import { Search } from '@lucide/vue'
import { focusRing } from '../../../utils/classes'
import TextInput from '../../forms/TextInput/TextInput.vue'

export interface PlaceRow {
  key: string
  label: string
  /** Id of the place; a row that opens a group has none. */
  id?: string
}

defineProps<{
  id: string
  rows: PlaceRow[]
  /** Text of the count line, already worded ("20 of 4 312 places in view"). */
  summary: string
  searchLabel: string
  empty: string
  selected?: string
  /** A line under the count, such as the places that sit in clusters. */
  note?: string
  /** Shows the map's own search field. */
  searchable?: boolean
}>()

const query = defineModel<string>('query', { default: '' })
const emit = defineEmits<{ choose: [row: PlaceRow] }>()
</script>

<template>
  <div
    :id="id"
    class="absolute left-3 top-14 z-20 flex max-h-[60%] w-72 max-w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-control border border-line bg-surface"
  >
    <div
      v-if="searchable"
      class="shrink-0 border-b border-line p-2"
    >
      <TextInput
        v-model="query"
        type="search"
        autocomplete="off"
        enterkeyhint="search"
        :label="searchLabel"
        hide-label
        :placeholder="searchLabel"
      >
        <template #leading>
          <Search />
        </template>
      </TextInput>
    </div>
    <div
      v-if="$slots.header"
      class="shrink-0 border-b border-line p-2"
    >
      <slot name="header" />
    </div>
    <p
      role="status"
      class="shrink-0 border-b border-line px-3 py-1.5 text-caption text-ink-muted"
    >
      {{ rows.length ? summary : empty }}
    </p>
    <ul class="divide-y divide-line overflow-auto">
      <li
        v-for="row in rows"
        :key="row.key"
      >
        <button
          type="button"
          :aria-pressed="row.id === undefined ? undefined : selected === row.id"
          :class="[
            'block w-full px-3 py-2 text-left text-body hover:bg-surface-muted pointer-coarse:min-h-touch',
            row.id !== undefined && selected === row.id ? 'bg-ink text-primary-on hover:bg-ink' : 'text-ink',
            focusRing,
          ]"
          @click="emit('choose', row)"
        >
          {{ row.label }}
        </button>
      </li>
    </ul>
    <p
      v-if="note"
      class="shrink-0 border-t border-line px-3 py-1.5 text-caption text-ink-muted"
    >
      {{ note }}
    </p>
  </div>
</template>
