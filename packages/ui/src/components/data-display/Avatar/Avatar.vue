<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
export type AvatarSize = 'sm' | 'md' | 'lg'
export type AvatarTone = 'success' | 'dark' | 'outline'

withDefaults(
  defineProps<{
    /** One or two letters, drawn uppercase; the caller derives them from the name. */
    initials: string
    /** Diameter step; `sm` fits dense rows, `lg` suits profile headers. */
    size?: AvatarSize
    /** `success` is the default tinted fill; `dark` and `outline` give contrast on tinted or plain surfaces. */
    tone?: AvatarTone
    /** Accessible name; without it the avatar is decorative and the adjacent text names the person. */
    label?: string
  }>(),
  { size: 'md', tone: 'success' },
)

const sizeClasses: Record<AvatarSize, string> = {
  sm: 'size-[34px] text-body-sm',
  md: 'size-[38px] text-body',
  lg: 'size-10 text-body-sm',
}

const toneClasses: Record<AvatarTone, string> = {
  success: 'bg-success-soft text-accent-strong',
  dark: 'bg-ink text-surface',
  outline: 'border-1.5 border-ink bg-surface text-ink',
}
</script>

<template>
  <span
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : true"
    :class="[
      'inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold uppercase',
      sizeClasses[size],
      toneClasses[tone],
    ]"
  >{{ initials }}</span>
</template>
