<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { CircleHelp } from '@lucide/vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { focusRing, touchTarget } from '../../../utils/classes'

withDefaults(
  defineProps<{
    /** Accessible name of the help button, such as "About the field notation"; it has no visible text. The popover carries it too. */
    label: string
    /** Side of the button the popover lines up with; it moves by itself when that would put it off the screen. */
    align?: 'start' | 'center' | 'end'
  }>(),
  { align: 'start' },
)

defineSlots<{
  /** Explanation drawn in the popover: a sentence or two of text, no controls. */
  default?: () => unknown
}>()
</script>

<template>
  <PopoverRoot>
    <PopoverTrigger as-child>
      <button
        type="button"
        :aria-label="label"
        :title="label"
        :class="['inline-flex size-6 items-center justify-center rounded-full text-ink-muted hover:text-ink', focusRing, touchTarget]"
      >
        <CircleHelp
          class="size-4"
          aria-hidden="true"
        />
      </button>
    </PopoverTrigger>
    <PopoverPortal>
      <PopoverContent
        :align="align"
        :side-offset="8"
        :collision-padding="8"
        :aria-label="label"
        class="z-50 w-64 max-w-[calc(100vw-1rem)] rounded-control border border-line-strong bg-surface p-3 text-body-sm font-normal text-ink shadow-lg"
      >
        <slot />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
