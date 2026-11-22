<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { focusRing } from '../../../utils/classes'
import SmartLink from '../SmartLink/SmartLink.vue'

withDefaults(
  defineProps<{
    /** Renders a link to the identity provider instead of a `<button>`; ignored while disabled. */
    href?: string
    /** Native button type, used when there is no `href`; `button` avoids submitting a surrounding form. */
    type?: 'button' | 'submit'
    /** Dims the button and blocks interaction; a disabled `href` button falls back to an inert `<button>`. */
    disabled?: boolean
  }>(),
  { type: 'button' },
)

defineSlots<{
  /** Provider logo shown before the label. */
  icon?: () => unknown
  /** Button text, e.g. "Continue with GitHub". */
  default?: () => unknown
}>()

const classes = [
  'flex h-11 w-full items-center justify-center gap-2 rounded-control border border-line-strong bg-surface px-4 text-ui font-semibold text-ink transition-colors hover:bg-surface-muted pointer-coarse:min-h-touch',
  focusRing,
]
</script>

<template>
  <SmartLink
    v-if="href && !disabled"
    :href="href"
    :class="classes"
  >
    <slot name="icon" />
    <slot />
  </SmartLink>
  <button
    v-else
    :type="type"
    :disabled="disabled"
    :class="[classes, disabled ? 'pointer-events-none opacity-50' : '']"
  >
    <slot name="icon" />
    <slot />
  </button>
</template>
