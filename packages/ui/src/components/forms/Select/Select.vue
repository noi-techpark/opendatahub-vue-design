<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'
import { computed, useAttrs, useId } from 'vue'

export interface SelectOption {
  /** Identifier written to the model when the option is chosen. */
  value: string
  /** Visible text of the option. */
  label: string
  /** Shows the option but makes it unselectable. */
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    /** Accessible name, rendered as a screen-reader-only label; use `FormField` when a visible one is needed. */
    label: string
    /** Entries of the native dropdown, in display order; the model holds the `value` of the selected one. */
    options: SelectOption[]
    /** Visible text before the value ("Sort:"); `label` stays the accessible name. */
    prefix?: string
    /** `lg` matches the height of large text inputs and buttons, for use beside them in a search row. */
    size?: 'md' | 'lg'
    /** Stretches the control to the full width of its container instead of fitting its content. */
    block?: boolean
    /** Draws the error border and sets `aria-invalid`; pair it with a `FormField` error message. */
    invalid?: boolean
  }>(),
  { size: 'md' },
)

defineOptions({ inheritAttrs: false })

/** `value` of the chosen option; while it matches no option the select shows blank until the user picks one. */
const model = defineModel<string>()
const attrs = useAttrs()
const generatedId = useId()
// A FormField hands its id down so its visible label targets the select.
const id = computed(() => (typeof attrs.id === 'string' ? attrs.id : generatedId))
// A `FormField` error flags the select through `aria-invalid`, which must draw the same border as `invalid`.
const isInvalid = computed(() => props.invalid || attrs['aria-invalid'] === true || attrs['aria-invalid'] === 'true')
</script>

<template>
  <div
    :class="[
      'relative items-center rounded-control border bg-surface text-ink pointer-coarse:min-h-touch',
      'has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-surface-muted has-[:disabled]:text-ink-subtle',
      isInvalid ? 'border-danger' : 'border-line',
      'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
      size === 'lg' ? 'h-[46px] px-4 text-ui' : 'h-10 px-3 text-body',
      block ? 'flex w-full' : 'inline-flex',
    ]"
  >
    <label
      :for="id"
      class="sr-only"
    >{{ label }}</label>
    <span
      v-if="prefix"
      class="mr-1 shrink-0"
      aria-hidden="true"
    >{{ prefix }}</span>
    <select
      :id="id"
      v-model="model"
      v-bind="$attrs"
      :aria-invalid="isInvalid ? true : undefined"
      class="odh-select h-full min-w-0 flex-1 cursor-pointer appearance-none truncate bg-transparent pr-6 outline-none disabled:cursor-not-allowed"
    >
      <option
        v-for="option in options"
        :key="option.value"
        :value="option.value"
        :disabled="option.disabled"
      >
        {{ option.label }}
      </option>
    </select>
    <ChevronDown
      class="pointer-events-none absolute right-3 size-4 text-ink-muted"
      aria-hidden="true"
    />
  </div>
</template>
