<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { X } from '@lucide/vue'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import IconButton from '../../actions/IconButton/IconButton.vue'

export type ModalSize = 'sm' | 'md' | 'lg'
export type ModalTitleSize = 'md' | 'lg'

withDefaults(
  defineProps<{
    /** Heading and the dialog's accessible name. */
    title: string
    /** Supporting line under the title, also the dialog's accessible description; omit when the body explains itself. */
    description?: string
    /** Maximum width of the panel; it shrinks to fit narrow screens. */
    size?: ModalSize
    /** `lg` is the welcome-style heading; pair it with `size="lg"`. */
    titleSize?: ModalTitleSize
    /** Accessible name of the close button; pass a translation. */
    closeLabel?: string
  }>(),
  { size: 'md', titleSize: 'md', closeLabel: 'Close' },
)

defineSlots<{
  /** Decorative icon beside the title, hidden from assistive technology; omitted when empty. */
  icon?: () => unknown
  /** Scrollable body of the dialog. */
  default?: () => unknown
  /** Right-aligned row for the dialog's actions, cancel before confirm; omitted when empty. */
  footer?: () => unknown
}>()

/** Whether the dialog is shown; bind with `v-model:open`, updated when the user closes it via the button, overlay or Escape. */
const open = defineModel<boolean>('open', { default: false })

const sizeClasses: Record<ModalSize, string> = {
  sm: 'max-w-[400px]',
  md: 'max-w-[520px]',
  lg: 'max-w-[560px]',
}
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-40 bg-ink/55" />
      <DialogContent
        v-bind="description ? {} : { 'aria-describedby': undefined }"
        :class="[
          'fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-control bg-surface text-ink',
          sizeClasses[size],
        ]"
      >
        <div class="flex shrink-0 items-start gap-3 px-5 pt-5 sm:px-7 sm:pt-7">
          <span
            v-if="$slots.icon"
            class="mt-0.5 flex shrink-0 items-center [&>svg]:size-6"
            aria-hidden="true"
          >
            <slot name="icon" />
          </span>
          <div class="min-w-0 flex-1">
            <DialogTitle :class="titleSize === 'lg' ? 'text-title-xl' : 'text-title-md'">
              {{ title }}
            </DialogTitle>
            <DialogDescription
              v-if="description"
              class="mt-1 text-body text-ink-muted"
            >
              {{ description }}
            </DialogDescription>
          </div>
          <DialogClose as-child>
            <IconButton
              :label="closeLabel"
              size="md"
              class="-mr-2 -mt-1"
            >
              <X
                class="size-5"
                aria-hidden="true"
              />
            </IconButton>
          </DialogClose>
        </div>
        <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-7">
          <slot />
        </div>
        <div
          v-if="$slots.footer"
          class="flex shrink-0 flex-wrap items-center justify-end gap-3 px-5 pb-5 sm:px-7 sm:pb-7"
        >
          <slot name="footer" />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
