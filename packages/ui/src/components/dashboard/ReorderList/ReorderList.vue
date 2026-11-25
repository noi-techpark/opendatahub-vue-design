<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChevronDown, ChevronUp } from '@lucide/vue'
import { ref } from 'vue'
import IconButton from '../../actions/IconButton/IconButton.vue'

export interface ReorderItem {
  id: string
  label: string
  /** Second line under the label, such as the size or a warning. */
  description?: string
}

const props = withDefaults(
  defineProps<{
    /** Rows in their current order; the parent reorders them when `move` fires. */
    items: ReorderItem[]
    /** Accessible name of the list. */
    label: string
    /** Label of a row's move up button; `{label}` is replaced. */
    moveUpLabel?: string
    /** Label of a row's move down button; `{label}` is replaced. */
    moveDownLabel?: string
    /** Read out after a move; `{label}`, `{position}` and `{total}` are replaced. */
    movedText?: string
  }>(),
  {
    moveUpLabel: 'Move {label} up',
    moveDownLabel: 'Move {label} down',
    movedText: '{label} moved to position {position} of {total}.',
  },
)

const emit = defineEmits<{
  /** `to` is the new index of the item. */
  move: [id: string, to: number]
}>()

defineSlots<{
  /** Controls after the move buttons of one row, such as a size choice or remove. */
  actions?: (props: { item: ReorderItem; index: number }) => unknown
}>()

const announcement = ref('')
const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''))

function move(item: ReorderItem, index: number, by: -1 | 1) {
  const to = index + by
  if (to < 0 || to >= props.items.length) return
  emit('move', item.id, to)
  announcement.value = fill(props.movedText, { label: item.label, position: to + 1, total: props.items.length })
}
</script>

<template>
  <div>
    <ol
      :aria-label="label"
      class="divide-y divide-line rounded-control border border-line bg-surface"
    >
      <li
        v-for="(item, index) in items"
        :key="item.id"
        class="flex flex-wrap items-center gap-x-2 gap-y-1.5 px-3 py-2"
      >
        <div class="min-w-0 basis-full sm:basis-0 sm:flex-1">
          <p class="truncate text-body font-semibold">
            {{ item.label }}
          </p>
          <p
            v-if="item.description"
            class="truncate text-body-sm text-ink-muted"
          >
            {{ item.description }}
          </p>
        </div>
        <slot
          name="actions"
          :item="item"
          :index="index"
        />
        <span class="ml-auto flex shrink-0">
          <IconButton
            :label="fill(moveUpLabel, { label: item.label })"
            size="md"
            :class="{ 'pointer-events-none opacity-40': index === 0 }"
            :aria-disabled="index === 0"
            @click="move(item, index, -1)"
          >
            <ChevronUp
              class="size-4"
              aria-hidden="true"
            />
          </IconButton>
          <IconButton
            :label="fill(moveDownLabel, { label: item.label })"
            size="md"
            :class="{ 'pointer-events-none opacity-40': index === items.length - 1 }"
            :aria-disabled="index === items.length - 1"
            @click="move(item, index, 1)"
          >
            <ChevronDown
              class="size-4"
              aria-hidden="true"
            />
          </IconButton>
        </span>
      </li>
    </ol>
    <p
      class="sr-only"
      role="status"
      aria-live="polite"
    >
      {{ announcement }}
    </p>
  </div>
</template>
