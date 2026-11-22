<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { CircleAlert } from '@lucide/vue'
import { computed, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    /** Visible caption wired to the control through its slot bindings; with `group` it becomes the fieldset legend. */
    label: string
    /** Helper text under the control, referenced by the control's `aria-describedby`. */
    hint?: string
    /** Validation message under the control; presence also flags the control as invalid and is announced as an alert. */
    error?: string
    /** Appends the `optionalLabel` marker next to the label, for fields that may be left empty. */
    optional?: boolean
    /** Marker text shown next to the label when `optional` is set; pass a translation. */
    optionalLabel?: string
    /** Renders a fieldset with the label as legend, for radio and checkbox groups. */
    group?: boolean
  }>(),
  { optionalLabel: 'optional' },
)

defineSlots<{
  /** The control. Bind the slot props onto the input element (`v-bind`) so label, hint and error are linked to it. */
  default?: (props: {
    /** Id the label points at; set it as the control's `id`. */
    id: string
    /** Space-separated ids of the hint and error paragraphs, or undefined when neither is shown. */
    'aria-describedby': string | undefined
    /** True while `error` is set, otherwise undefined so the attribute is omitted. */
    'aria-invalid': true | undefined
    /** Id of the label element; useful for groups whose controls are not a single labelable input. */
    'aria-labelledby': string
  }) => unknown
  /** Sits opposite the label, e.g. a "Forgot password?" link. */
  action?: () => unknown
}>()

const id = useId()
const labelId = `${id}-label`
const hintId = `${id}-hint`
const errorId = `${id}-error`

const describedBy = computed(
  () => [props.hint && hintId, props.error && errorId].filter(Boolean).join(' ') || undefined,
)

const bindings = computed(() => ({
  id,
  'aria-describedby': describedBy.value,
  'aria-invalid': props.error ? (true as const) : undefined,
  'aria-labelledby': labelId,
}))

const labelClasses = 'text-body font-bold text-ink'
</script>

<template>
  <component
    :is="group ? 'fieldset' : 'div'"
    :aria-describedby="group ? describedBy : undefined"
    class="m-0 min-w-0 border-0 p-0"
  >
    <legend
      v-if="group"
      :id="labelId"
      :class="['mb-1.5 p-0', labelClasses]"
    >
      {{ label }}<span
        v-if="optional"
        class="font-normal text-ink-muted"
      > · {{ optionalLabel }}</span>
    </legend>
    <div
      v-else
      class="mb-1.5 flex items-baseline justify-between gap-3"
    >
      <label
        :id="labelId"
        :for="id"
        :class="labelClasses"
      >{{ label }}<span
        v-if="optional"
        class="font-normal text-ink-muted"
      > · {{ optionalLabel }}</span></label>
      <slot name="action" />
    </div>
    <slot v-bind="bindings" />
    <p
      v-if="hint"
      :id="hintId"
      class="mt-1.5 text-caption text-ink-muted"
    >
      {{ hint }}
    </p>
    <p
      v-if="error"
      :id="errorId"
      role="alert"
      class="mt-1.5 flex items-start gap-1.5 text-body-sm font-semibold text-danger"
    >
      <CircleAlert
        class="mt-px size-4 shrink-0"
        aria-hidden="true"
      />
      {{ error }}
    </p>
  </component>
</template>
