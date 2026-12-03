<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
export type TagTone = 'success' | 'warning' | 'danger' | 'outline' | 'dark' | 'muted' | 'plain'

withDefaults(
  defineProps<{
    /** Meaning carried by colour: `success`, `warning` and `danger` for status, `dark` to stress, `plain` for bare uppercase text without a box. */
    tone?: TagTone
  }>(),
  { tone: 'outline' },
)

defineSlots<{
  /** Short text of the tag; it is uppercased, so keep it to a word or two. An icon (an `svg`) before the text is sized to the line and kept apart from it by the tag itself, so a tag with an icon is as tall and sits as level as one without. */
  default?: () => unknown
}>()

const toneClasses: Record<TagTone, string> = {
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  outline: 'border border-line-strong text-ink',
  dark: 'bg-ink text-surface',
  muted: 'bg-surface-muted text-ink-muted',
  plain: 'text-ink-muted',
}
</script>

<template>
  <span
    :class="[
      // `align-middle`: an inline-flex box takes its baseline from its first item, which for an icon is the icon's bottom edge, so
      // a tag with an icon would sit higher in a line than its neighbours.
      'inline-flex max-w-full items-center gap-1 align-middle uppercase [&>svg]:size-3 [&>svg]:shrink-0',
      tone === 'plain'
        ? 'text-eyebrow'
        : 'min-h-[22px] rounded-control px-[7px] py-0.5 text-tag',
      toneClasses[tone],
    ]"
  >
    <slot />
  </span>
</template>
