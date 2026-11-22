<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { CircleAlert, CircleCheck, Info, TriangleAlert } from '@lucide/vue'
import { computed } from 'vue'

export type AlertTone = 'info' | 'success' | 'warning' | 'danger'

const props = withDefaults(
  defineProps<{
    /** Colour and icon; `danger` is announced assertively (`role="alert"`), the others politely (`role="status"`). */
    tone?: AlertTone
    /** Bold first line above the message; use when the message alone does not say what happened. */
    title?: string
  }>(),
  { tone: 'info' },
)

defineSlots<{
  /** Message text under the optional title; may include a link or short markup. */
  default?: () => unknown
}>()

const icons = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleAlert }

const toneClasses: Record<AlertTone, string> = {
  info: 'border-line bg-surface',
  success: 'border-success bg-success-soft',
  warning: 'border-warning bg-warning-soft',
  danger: 'border-danger bg-danger-soft',
}

const iconClasses: Record<AlertTone, string> = {
  info: 'text-ink',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
}

// Only errors interrupt; the rest wait to be read.
const role = computed(() => (props.tone === 'danger' ? 'alert' : 'status'))
</script>

<template>
  <div
    :role="role"
    :class="['flex items-start gap-3 rounded-control border px-4 py-3.5 text-body text-ink', toneClasses[tone]]"
  >
    <component
      :is="icons[tone]"
      :class="['mt-px size-5 shrink-0', iconClasses[tone]]"
      aria-hidden="true"
    />
    <div class="min-w-0 flex-1">
      <p
        v-if="title"
        class="font-bold"
      >
        {{ title }}
      </p>
      <slot />
    </div>
  </div>
</template>
