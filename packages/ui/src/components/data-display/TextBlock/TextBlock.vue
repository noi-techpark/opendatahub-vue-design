<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
withDefaults(
  defineProps<{
    /** The text, shown exactly as written: no markup is read, and a line break stays a line break. */
    text: string
    /** Muted colour and a smaller size, for a note rather than for body copy. */
    tone?: 'body' | 'muted'
  }>(),
  { tone: 'body' },
)
</script>

<template>
  <p
    :class="[
      'max-w-measure whitespace-pre-line break-words',
      tone === 'muted' ? 'text-body text-ink-muted' : 'text-body-lg text-ink',
    ]"
  >
    {{ text }}
  </p>
</template>
