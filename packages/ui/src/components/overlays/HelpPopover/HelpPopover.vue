<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { CircleHelp } from '@lucide/vue'
import { onBeforeUnmount, ref, useId, useTemplateRef, watch } from 'vue'
import { focusRing, touchTarget } from '../../../utils/classes'

withDefaults(
  defineProps<{
    /** Accessible name of the help button, such as "About the field notation"; it has no visible text. */
    label: string
    /** Side of the button the popover lines up with; `end` opens it towards the start of the line, for a button at the end of a row. */
    align?: 'start' | 'end'
  }>(),
  { align: 'start' },
)

defineSlots<{
  /** Explanation drawn in the popover: a sentence or two of text, no controls. */
  default?: () => unknown
}>()

const open = ref(false)
const id = useId()
const root = useTemplateRef<HTMLElement>('root')
const button = useTemplateRef<HTMLButtonElement>('button')

function outside(event: Event) {
  if (root.value && !root.value.contains(event.target as Node)) open.value = false
}

function escape(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !open.value) return
  open.value = false
  button.value?.focus()
}

watch(open, (isOpen) => {
  if (isOpen) document.addEventListener('pointerdown', outside)
  else document.removeEventListener('pointerdown', outside)
})
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside))
</script>

<template>
  <span
    ref="root"
    class="relative inline-flex"
    @keydown="escape"
  >
    <button
      ref="button"
      type="button"
      :aria-expanded="open"
      :aria-controls="open ? id : undefined"
      :aria-label="label"
      :title="label"
      :class="['inline-flex size-6 items-center justify-center rounded-full text-ink-muted hover:text-ink', focusRing, touchTarget]"
      @click="open = !open"
    >
      <CircleHelp
        class="size-4"
        aria-hidden="true"
      />
    </button>
    <span
      v-if="open"
      :id="id"
      role="note"
      :class="[
        'absolute top-full z-20 mt-2 block w-64 max-w-[calc(100vw-2rem)] rounded-control border border-line bg-surface p-3 text-body-sm font-normal text-ink',
        align === 'end' ? 'right-0' : 'left-0',
      ]"
    >
      <slot />
    </span>
  </span>
</template>
