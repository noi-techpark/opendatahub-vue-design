<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Check, X } from '@lucide/vue'
import { onBeforeUnmount, ref } from 'vue'
import Button from '../Button/Button.vue'
import type { ButtonVariant } from '../Button/Button.vue'

const props = withDefaults(
  defineProps<{
    /** Text written to the clipboard when clicked. */
    value: string
    /** Visible button text before copying; apps pass a translation. */
    label?: string
    /** Text shown for two seconds after a copy, announced politely to screen readers; pass a translation. */
    copiedLabel?: string
    /** Text shown for two seconds when the clipboard write was refused or the API is missing (insecure context), announced politely to screen readers; pass a translation. */
    failedLabel?: string
    /** Passed to the underlying button; `primary` makes the copy action prominent. */
    variant?: ButtonVariant
  }>(),
  { label: 'Copy', copiedLabel: 'Copied', failedLabel: 'Copy failed', variant: 'primary' },
)

const emit = defineEmits<{
  /** Fires after the clipboard accepted the text; payload is the copied `value`. */
  copy: [value: string]
  /** Fires when the clipboard write was refused or `navigator.clipboard` is missing; payload is the `value` that was not copied, so hosts can offer their own fallback. */
  'copy-failed': [value: string]
}>()

const result = ref<'copied' | 'failed' | undefined>()
let timer: ReturnType<typeof setTimeout> | undefined

// The clipboard API is missing outside secure contexts and rejects without permission; a missing API
// throws on the property access, so one catch covers both.
async function copy() {
  try {
    await navigator.clipboard.writeText(props.value)
    result.value = 'copied'
    emit('copy', props.value)
  } catch {
    result.value = 'failed'
    emit('copy-failed', props.value)
  }
  clearTimeout(timer)
  timer = setTimeout(() => {
    result.value = undefined
  }, 2000)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <Button
    :variant="variant"
    @click="copy"
  >
    <template
      v-if="result"
      #leading
    >
      <Check
        v-if="result === 'copied'"
        class="size-4"
        aria-hidden="true"
      />
      <X
        v-else
        class="size-4"
        aria-hidden="true"
      />
    </template>
    <span aria-live="polite">{{ result === 'copied' ? copiedLabel : result === 'failed' ? failedLabel : label }}</span>
  </Button>
</template>
