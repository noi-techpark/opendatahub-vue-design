<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { focusRing, touchTarget } from '../../../utils/classes'

withDefaults(
  defineProps<{
    /** Accessible name and tooltip; required because the button shows only an icon. */
    label: string
    /** Hit area: `sm` is 24px for dense toolbars, `md` is 36px for headers and dialogs. */
    size?: 'sm' | 'md'
    /** Set for toggles (bookmark, follow); leave undefined for plain actions. */
    pressed?: boolean
  }>(),
  { size: 'sm', pressed: undefined },
)

defineEmits<{
  /** Fires on every click of the button; payload is the native mouse event. */
  click: [event: MouseEvent]
}>()

defineSlots<{
  /** The icon, usually a sized SVG; mark it `aria-hidden`, the `label` already names the button. */
  default?: () => unknown
}>()
</script>

<template>
  <button
    type="button"
    :aria-label="label"
    :title="label"
    :aria-pressed="pressed"
    :class="[
      'inline-flex items-center justify-center rounded-control text-ink transition-colors hover:bg-surface-muted',
      size === 'sm' ? 'size-6' : 'size-9',
      focusRing,
      touchTarget,
    ]"
    @click="$emit('click', $event)"
  >
    <slot />
  </button>
</template>
