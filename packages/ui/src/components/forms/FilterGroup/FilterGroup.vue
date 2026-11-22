<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { useId } from 'vue'

defineProps<{
  /** Group heading rendered as an `h3`; it names the group for assistive tech. */
  title: string
}>()

defineSlots<{
  /** Small note on the heading row, e.g. a "3 selected" count or a reset link. */
  aside?: () => unknown
  /** The group's controls, typically a list of checkboxes or chips; the heading spacing is dropped when empty. */
  default?: () => unknown
}>()

const titleId = useId()
</script>

<template>
  <div
    role="group"
    :aria-labelledby="titleId"
  >
    <div :class="['flex items-center justify-between gap-3', $slots.default ? 'mb-2.5' : '']">
      <h3
        :id="titleId"
        class="text-ui font-bold"
      >
        {{ title }}
      </h3>
      <span
        v-if="$slots.aside"
        class="text-caption text-ink-muted"
      >
        <slot name="aside" />
      </span>
    </div>
    <slot />
  </div>
</template>
