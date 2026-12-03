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
    /** Omit it when a surrounding `FormField` or an `aria-label` names the input. */
    label?: string
    /** Keeps the label for assistive tech only, for inputs whose purpose is visible from context. */
    hideLabel?: boolean
    /** `lg` is the taller variant used in search bars and sign-in forms. */
    size?: 'md' | 'lg'
    /** Draws the error border and sets `aria-invalid`; pair it with a `FormField` error message. */
    invalid?: boolean
  }>(),
  { size: 'md' },
)

/** Text content of the input; updates on every keystroke. */
const model = defineModel<string>({ default: '' })

defineSlots<{
  /** Decorative icon inside the left edge, sized to the input; hidden from assistive tech and it adds left padding. */
  leading?: () => unknown
  /** Interactive control inside the right edge, such as a clear button; it adds right padding and, unlike `leading`, is reachable by keyboard and pointer; it follows the input in the tab order. */
  trailing?: () => unknown
}>()
const ownId = useId()
const attrs = useAttrs()

// `FormField` hands its id through the slot; the label's `for` has to follow it.
const inputId = computed(() => (typeof attrs.id === 'string' ? attrs.id : ownId))
// A `FormField` error flags the input through `aria-invalid`, which must draw the same border as `invalid`.
const isInvalid = computed(() => props.invalid || attrs['aria-invalid'] === true || attrs['aria-invalid'] === 'true')
const ariaInvalid = computed(() => (isInvalid.value ? true : undefined))
</script>

<template>
  <div class="w-full min-w-0">
    <label
      v-if="label"
      :for="inputId"
      :class="hideLabel ? 'sr-only' : 'mb-1 block text-body-sm font-semibold'"
    >{{ label }}</label>
    <div class="relative">
      <span
        v-if="$slots.leading"
        :class="[
          'pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-muted',
          size === 'lg' ? 'left-3.5 [&>svg]:size-5' : 'left-2.5 [&>svg]:size-4',
        ]"
        aria-hidden="true"
      >
        <slot name="leading" />
      </span>
      <input
        v-model="model"
        type="text"
        v-bind="$attrs"
        :id="inputId"
        :aria-invalid="ariaInvalid"
        :class="[
          'block w-full rounded-control border bg-surface text-ink placeholder:text-ink-subtle pointer-coarse:min-h-touch',
          'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-subtle read-only:bg-surface-muted',
          isInvalid ? 'border-danger' : 'border-line',
          size === 'lg' ? 'h-[46px] text-ui' : 'h-10 text-body',
          $slots.leading ? (size === 'lg' ? 'pl-11' : 'pl-[34px]') : size === 'lg' ? 'pl-3.5' : 'pl-2.5',
          $slots.trailing ? (size === 'lg' ? 'pr-12' : 'pr-10') : size === 'lg' ? 'pr-3.5' : 'pr-2.5',
          focusRing,
        ]"
      >
      <span
        v-if="$slots.trailing"
        :class="['absolute top-1/2 -translate-y-1/2', size === 'lg' ? 'right-1.5' : 'right-0.5']"
      >
        <slot name="trailing" />
      </span>
    </div>
  </div>
</template>
