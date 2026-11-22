<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { focusRing, touchTarget } from '../../../utils/classes'
import SmartLink from '../SmartLink/SmartLink.vue'

withDefaults(
  defineProps<{
    /** Destination; internal paths are routed client-side when the app provides a link component. */
    href: string
    /** Height and text size of the pill; `sm` suits dense tag rows. */
    size?: 'sm' | 'md'
  }>(),
  { size: 'md' },
)

defineSlots<{
  /** Pill text, kept to one line. */
  default?: () => unknown
}>()
</script>

<template>
  <SmartLink
    :href="href"
    :class="[
      'inline-flex items-center whitespace-nowrap rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-muted',
      size === 'md' ? 'h-8 px-[15px] text-body' : 'h-[26.5px] px-3 text-body-sm',
      focusRing,
      touchTarget,
    ]"
  >
    <slot />
  </SmartLink>
</template>
