<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { focusRing, touchTarget } from '../../../utils/classes'

withDefaults(
  defineProps<{
    /** What the count stands for, such as "All providers": the button's name is its visible text followed by this ("+2 All providers"), so the visible text is part of the name, and the popover carries it. Pass a translation. */
    label: string
    /** Side of the button the popover lines up with; it moves by itself when that would put it off the screen. */
    align?: 'start' | 'center' | 'end'
  }>(),
  { align: 'start' },
)

defineSlots<{
  /** What the button shows, such as `+2`. */
  default?: () => unknown
  /** The full list the count stands for; plain text or a list, no controls. */
  content?: () => unknown
}>()
</script>

<template>
  <PopoverRoot>
    <PopoverTrigger as-child>
      <button
        type="button"
        :title="label"
        :class="['inline-flex shrink-0 items-center rounded-inner bg-surface-muted px-1 text-caption text-ink-muted hover:text-ink', focusRing, touchTarget]"
      >
        <slot /><span class="sr-only"> {{ label }}</span>
      </button>
    </PopoverTrigger>
    <PopoverPortal>
      <PopoverContent
        :align="align"
        :side-offset="6"
        :collision-padding="8"
        :aria-label="label"
        class="z-50 w-64 max-w-[calc(100vw-1rem)] rounded-control border border-line-strong bg-surface p-3 text-body-sm font-normal text-ink shadow-lg"
      >
        <slot name="content" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
