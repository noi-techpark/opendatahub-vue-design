<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { CalendarDays } from '@lucide/vue'
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot } from 'reka-ui'
import { nextTick, ref, useId, watch } from 'vue'
import { focusRing } from '../../../utils/classes'
import { useMediaQuery } from '../../../utils/useMediaQuery'
import Drawer from '../../overlays/Drawer/Drawer.vue'

// The trigger field and the dialog of the date pickers: a popover anchored to the field, or a bottom
// sheet on phones. Every way of closing it (Esc, a click outside, the sheet's close button) sets
// `open` to false; the picker decides what that means.

defineOptions({ inheritAttrs: false })

defineProps<{
  /** Name of the field, read before its value. */
  label: string
  /** The value as text, or the placeholder. */
  text: string
  /** Shown before `text` in bold, such as the name of a preset. */
  emphasis?: string
  /** Whether `text` is a placeholder. */
  empty: boolean
  /** Accessible name of the dialog and the title of the sheet. */
  dialogLabel: string
  /** Accessible name of the sheet's close button. */
  closeLabel: string
  disabled?: boolean
}>()

defineSlots<{
  /** The calendar and its fields. */
  default?: () => unknown
  /** Apply and Cancel, pinned below the body; omitted when empty. */
  actions?: () => unknown
}>()

const open = defineModel<boolean>('open', { required: true })

const sheet = useMediaQuery('(max-width: 639px)')
const trigger = ref<HTMLButtonElement>()
const dialogId = useId()

function onInteractOutside(event: Event) {
  // The trigger toggles on its own click; closing here first would reopen it on that click.
  if (trigger.value?.contains(event.target as Node)) event.preventDefault()
}

function returnFocus(event?: Event) {
  event?.preventDefault()
  trigger.value?.focus()
}

// A sheet has no trigger of its own to give focus back to.
watch(open, (isOpen) => {
  if (!isOpen && sheet.value) nextTick(() => returnFocus())
})

defineExpose({ focus: () => trigger.value?.focus() })

</script>

<template>
  <PopoverRoot
    :open="open && !sheet"
    @update:open="(value: boolean) => (open = value)"
  >
    <PopoverAnchor as-child>
      <button
        v-bind="$attrs"
        ref="trigger"
        type="button"
        aria-haspopup="dialog"
        :aria-expanded="open"
        :aria-controls="open && !sheet ? dialogId : undefined"
        :disabled="disabled"
        :class="[
          'inline-flex h-10 min-w-0 max-w-full items-center gap-2 rounded-control border border-line bg-surface px-3 text-left text-body text-ink pointer-coarse:min-h-touch',
          'hover:bg-surface-muted disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-subtle',
          focusRing,
        ]"
        data-picker-trigger
        @click="open = !open"
      >
        <CalendarDays
          class="size-4 shrink-0 text-ink-muted"
          aria-hidden="true"
        />
        <span class="sr-only">{{ label }}: </span>
        <span
          v-if="emphasis"
          class="shrink-0 font-bold"
        >{{ emphasis }}<span class="sr-only">, </span></span>
        <span
          :class="['truncate', empty ? 'text-ink-subtle' : emphasis ? 'text-ink-muted' : '']"
        >{{ text }}</span>
      </button>
    </PopoverAnchor>

    <PopoverPortal>
      <PopoverContent
        :id="dialogId"
        role="dialog"
        :aria-label="dialogLabel"
        align="start"
        :side-offset="6"
        :collision-padding="8"
        class="z-50 flex max-h-[var(--reka-popover-content-available-height)] max-w-[calc(100vw-1rem)] flex-col overflow-y-auto rounded-control border border-line-strong bg-surface text-ink shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]"
        @open-auto-focus.prevent
        @close-auto-focus="returnFocus"
        @interact-outside="onInteractOutside"
      >
        <slot />
        <div
          v-if="$slots.actions"
          class="flex justify-end gap-2 border-t border-line p-3"
        >
          <slot name="actions" />
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>

  <Drawer
    v-if="sheet"
    v-model:open="open"
    side="bottom"
    :title="dialogLabel"
    :close-label="closeLabel"
  >
    <slot />
    <template
      v-if="$slots.actions"
      #footer
    >
      <div class="flex justify-end gap-2">
        <slot name="actions" />
      </div>
    </template>
  </Drawer>
</template>
