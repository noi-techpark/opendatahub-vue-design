<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { X } from '@lucide/vue'
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import IconButton from '../../actions/IconButton/IconButton.vue'

withDefaults(
  defineProps<{
    /** Heading in the header and the dialog's accessible name; kept as a screen-reader-only title when `headerless`. */
    title: string
    /** `bottom` is a sheet that rises from the lower edge, for narrow screens. */
    side?: 'left' | 'right' | 'bottom'
    /** Width of a side drawer: `md` is 360px, `lg` is 520px. */
    size?: 'md' | 'lg'
    /** Accessible name of the close button; pass a translation. */
    closeLabel?: string
    /** For content that brings its own close control; the title stays for assistive technology. */
    headerless?: boolean
  }>(),
  { side: 'right', size: 'md', closeLabel: 'Close' },
)

defineSlots<{
  /** Scrollable body of the drawer. */
  default?: () => unknown
  /** Pinned bar below the body for actions such as apply or save; omitted when empty. */
  footer?: () => unknown
}>()

/** Whether the drawer is shown; bind with `v-model:open`, updated when the user closes it via the button, overlay or Escape. */
const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-40 bg-ink/40" />
      <DialogContent
        :aria-describedby="undefined"
        :class="[
          'fixed z-50 flex flex-col bg-surface text-ink',
          side === 'bottom'
            ? 'inset-x-0 bottom-0 max-h-[92dvh] rounded-t-control border-t border-line'
            : [
                'inset-y-0',
                size === 'lg' ? 'w-[min(100%,520px)]' : 'w-[min(100%,360px)]',
                side === 'left' ? 'left-0 border-r border-line' : 'right-0 border-l border-line',
              ],
        ]"
      >
        <DialogTitle
          v-if="headerless"
          class="sr-only"
        >
          {{ title }}
        </DialogTitle>
        <div
          v-else
          class="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3"
        >
          <DialogTitle class="text-title-sm">
            {{ title }}
          </DialogTitle>
          <DialogClose as-child>
            <IconButton
              :label="closeLabel"
              size="md"
            >
              <X
                class="size-5"
                aria-hidden="true"
              />
            </IconButton>
          </DialogClose>
        </div>
        <div class="min-h-0 flex-1 overflow-y-auto">
          <slot />
        </div>
        <div
          v-if="$slots.footer"
          class="shrink-0 border-t border-line p-4"
        >
          <slot name="footer" />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
