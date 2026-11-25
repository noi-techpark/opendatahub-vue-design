<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import { useId } from 'vue'
import { stretchedLink } from '../../../utils/classes'

defineProps<{
  /** The card's name and the only button in it; its hit area covers the whole card. */
  title: string
  /** Supporting text; read after the name through `aria-describedby`. */
  description?: string
  /** Replaces the button's accessible name when the title alone is not enough, such as "Preview and add Map". */
  label?: string
  /** Visible cue at the end of the card that the card does something, e.g. "Preview and add". */
  cue?: string
  /** Dims the card and blocks it. */
  disabled?: boolean
}>()

defineSlots<{
  /** Tags or other small facts beside the title. */
  meta?: () => unknown
  /** Footer line of the card, such as a default size. */
  footer?: () => unknown
}>()

defineEmits<{
  /** The card was chosen, with a click, a tap, Enter or Space. */
  select: []
}>()

const descriptionId = useId()
</script>

<template>
  <article
    :class="[
      'group relative flex flex-col gap-2 rounded-control border border-line bg-surface p-4 transition-colors',
      'has-[:focus-visible]:border-ink',
      disabled ? 'opacity-50' : 'hover:border-ink hover:bg-surface-muted',
    ]"
  >
    <div class="flex flex-wrap items-center gap-2">
      <h3 class="text-body-lg font-bold">
        <button
          type="button"
          :aria-label="label"
          :aria-describedby="description ? descriptionId : undefined"
          :disabled="disabled"
          :class="['cursor-pointer text-left disabled:cursor-not-allowed', stretchedLink]"
          @click="$emit('select')"
        >
          {{ title }}
        </button>
      </h3>
      <slot name="meta" />
    </div>
    <p
      v-if="description"
      :id="descriptionId"
      class="text-body text-ink-muted"
    >
      {{ description }}
    </p>
    <div
      v-if="cue || $slots.footer"
      class="flex flex-wrap items-center justify-between gap-2 text-body-sm"
    >
      <span class="text-ink-muted"><slot name="footer" /></span>
      <span
        v-if="cue"
        class="inline-flex items-center gap-0.5 font-bold"
        aria-hidden="true"
      >
        {{ cue }}
        <ChevronRight class="size-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </div>
  </article>
</template>
