<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed, useAttrs, useId } from 'vue'
import { focusRing } from '../../../utils/classes'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** Omit it when a surrounding `FormField` or an `aria-label` names the field. */
    label?: string
    /** Keeps the label for assistive tech only, for fields whose purpose is visible from context. */
    hideLabel?: boolean
    /** Visible lines of text before the field scrolls; the user can still drag it taller. */
    rows?: number
    /** Draws the error border and sets `aria-invalid`; pair it with a `FormField` error message. */
    invalid?: boolean
    /** Sets the text in the monospace face, for code, JSON and identifiers. */
    mono?: boolean
  }>(),
  { rows: 3 },
)

/** Text content of the field; updates on every keystroke. */
const model = defineModel<string>({ default: '' })

const ownId = useId()
const attrs = useAttrs()

// `FormField` hands its id through the slot; the label's `for` has to follow it.
const textareaId = computed(() => (typeof attrs.id === 'string' ? attrs.id : ownId))
// A `FormField` error flags the field through `aria-invalid`, which must draw the same border as `invalid`.
const isInvalid = computed(() => props.invalid || attrs['aria-invalid'] === true || attrs['aria-invalid'] === 'true')
</script>

<template>
  <div class="w-full min-w-0">
    <label
      v-if="label"
      :for="textareaId"
      :class="hideLabel ? 'sr-only' : 'mb-1 block text-body-sm font-semibold'"
    >{{ label }}</label>
    <textarea
      v-model="model"
      v-bind="$attrs"
      :id="textareaId"
      :rows="rows"
      :aria-invalid="isInvalid ? true : undefined"
      :class="[
        'block min-h-[76px] w-full resize-y rounded-control border bg-surface px-2.5 py-2 text-body text-ink placeholder:text-ink-subtle',
        'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-subtle read-only:bg-surface-muted',
        isInvalid ? 'border-danger' : 'border-line',
        mono ? 'font-mono' : '',
        focusRing,
      ]"
    />
  </div>
</template>
