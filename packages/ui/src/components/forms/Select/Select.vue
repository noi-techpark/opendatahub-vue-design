<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Check, ChevronDown, ChevronUp, X } from '@lucide/vue'
import {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectTrigger,
  SelectViewport,
} from 'reka-ui'
import { computed, ref, useAttrs, useId } from 'vue'
import type { Component } from 'vue'
import { useMediaQuery } from '../../../utils/useMediaQuery'
import IconButton from '../../actions/IconButton/IconButton.vue'
import { controlClasses, descriptionClasses, indicatorClasses, itemClasses, listClasses, valueEnd, valueStart } from './classes'
import { fromItem, toItem } from './option'
import type { SelectOption } from './option'
import SelectSearchable from './SelectSearchable.vue'
import { useListPortal } from './useListPortal'

const props = withDefaults(
  defineProps<{
    /** Accessible name, rendered as a screen-reader-only label; use `FormField` when a visible one is needed. */
    label: string
    /** Entries of the dropdown, in display order; the model holds the `value` of the selected one. */
    options: SelectOption[]
    /** Visible text before the value ("Sort:"); `label` stays the accessible name. */
    prefix?: string
    /** Icon drawn before the value, such as a globe for a language choice. */
    icon?: Component
    /** `lg` matches the height of large text inputs and buttons, for use beside them in a search row. */
    size?: 'md' | 'lg'
    /** Stretches the control to the full width of its container instead of fitting its content. */
    block?: boolean
    /** Draws the error border and sets `aria-invalid`; pair it with a `FormField` error message. */
    invalid?: boolean
    /** Where the open list is attached: a selector or an element. By default the modal `<dialog>` that holds the control, which is the only place a list can be seen and used above it, else the page body. */
    to?: string | HTMLElement
    /** Makes the control a text field: typing narrows the list to the options whose `label` or `description` contains the text, ignoring case and accents. Touch screens get the designed list too, since the native picker cannot search. */
    searchable?: boolean
    /** With `searchable`, text that is no option's label written exactly alike (case and accents count) can be kept: Enter on the first row or leaving the field makes it the model value, and emptying the field clears it. */
    allowCustom?: boolean
    /** Shown in the list of a `searchable` select when no option matches what was typed. */
    emptyText?: string
    /** First row of an `allowCustom` list while the typed text matches no option exactly; `{text}` is replaced by that text. */
    customLabel?: string
    /** Last row of a `searchable` list that shows only the first 100 matches; `{count}` is the number left out. */
    moreLabel?: string
    /** Shows a button that empties the model (`undefined`) while it holds a value, such as for a filter. */
    clearable?: boolean
    /** Accessible name and tooltip of the clear button. */
    clearLabel?: string
  }>(),
  {
    size: 'md',
    emptyText: 'No matches',
    customLabel: 'Use “{text}”',
    moreLabel: '{count} more, keep typing to narrow the list',
    clearLabel: 'Clear',
  },
)

defineOptions({ inheritAttrs: false })

/** `value` of the chosen option, or the typed text with `allowCustom`; while it matches no option the select shows blank until the user picks one. */
const model = defineModel<string>()
const emit = defineEmits<{
  /** With `searchable`, the text as typed (untrimmed) after each keystroke or finished composition, never the label the field shows again on close; for a search on the server, which the app debounces. */
  search: [text: string]
}>()
const attrs = useAttrs()
const generatedId = useId()
// A FormField hands its id down so its visible label targets the select.
const id = computed(() => (typeof attrs.id === 'string' ? attrs.id : generatedId))
// A `FormField` error flags the select through `aria-invalid`, which must draw the same border as `invalid`.
const isInvalid = computed(() => props.invalid || attrs['aria-invalid'] === true || attrs['aria-invalid'] === 'true')

// Touch screens keep the operating system's picker, which cannot search; every other pointer, and a searchable select, gets the designed list.
const coarsePointer = useMediaQuery('(pointer: coarse)')
const native = computed(() => coarsePointer.value && !props.searchable)
const isDisabled = computed(() => attrs.disabled !== undefined && attrs.disabled !== false)
const selectedOption = computed(() => props.options.find((option) => option.value === model.value))
const selectedLabel = computed(() => selectedOption.value?.label ?? '')
const triggerAttrs = computed(() => {
  const { id: _id, disabled: _disabled, name: _name, required: _required, ...rest } = attrs
  return rest
})
const showClear = computed(() => props.clearable && !isDisabled.value && model.value !== undefined && model.value !== '')
const start = computed(() => valueStart(props.size, !!props.icon))
const end = computed(() => valueEnd(props.size, showClear.value))

// The primitive's own form field (it needs a name, which it is not given) would submit the stand-in and ignore `required`, so the form gets this one.
const formName = computed(() => (typeof attrs.name === 'string' && attrs.name ? attrs.name : undefined))
const isRequired = computed(() => attrs.required !== undefined && attrs.required !== false)
const control = ref<HTMLElement | null>(null)
const trigger = ref<{ $el: HTMLElement } | null>(null)
const searchField = ref<{ focus: () => void } | null>(null)
const { portalTarget, onOpenChange } = useListPortal(
  () => control.value,
  () => props.to,
)

function focusControl() {
  if (props.searchable) searchField.value?.focus()
  else if (native.value) control.value?.querySelector('select')?.focus()
  else trigger.value?.$el.focus()
}

function clear() {
  model.value = undefined
  focusControl()
}
</script>

<template>
  <div
    ref="control"
    :class="[...controlClasses({ size, block, invalid: isInvalid }), native ? (size === 'lg' ? 'px-4' : 'px-3') : '']"
  >
    <label
      :for="id"
      class="sr-only"
    >{{ label }}</label>
    <component
      :is="icon"
      v-if="icon"
      class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
      aria-hidden="true"
    />
    <span
      v-if="prefix && native"
      class="mr-1 shrink-0"
      aria-hidden="true"
    >{{ prefix }}</span>
    <select
      v-if="native"
      :id="id"
      v-model="model"
      v-bind="$attrs"
      :aria-invalid="isInvalid ? true : undefined"
      :class="[
        'h-full min-w-0 flex-1 cursor-pointer appearance-none truncate bg-transparent outline-none disabled:cursor-not-allowed',
        icon ? 'pl-6' : '',
        showClear ? 'pr-12' : 'pr-6',
      ]"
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
    <SelectSearchable
      v-else-if="searchable"
      :id="id"
      ref="searchField"
      v-model="model"
      v-bind="triggerAttrs"
      :aria-invalid="isInvalid ? true : undefined"
      :label="label"
      :options="options"
      :control="control"
      :to="to"
      :prefix="prefix"
      :disabled="isDisabled"
      :required="isRequired"
      :start-class="start"
      :end-class="end"
      :allow-custom="allowCustom"
      :empty-text="emptyText"
      :custom-label="customLabel"
      :more-label="moreLabel"
      @search="emit('search', $event)"
    />
    <SelectRoot
      v-else
      :model-value="model === undefined ? undefined : toItem(model)"
      :disabled="isDisabled"
      :required="isRequired"
      @update:model-value="model = fromItem($event as string)"
      @update:open="onOpenChange"
    >
      <SelectTrigger
        :id="id"
        ref="trigger"
        v-bind="triggerAttrs"
        :data-value="model"
        :aria-invalid="isInvalid ? true : undefined"
        :class="[
          'flex h-full min-w-0 flex-1 cursor-pointer items-center bg-transparent text-left outline-none disabled:cursor-not-allowed',
          start,
          end,
        ]"
      >
        <span
          v-if="prefix"
          class="mr-1 shrink-0"
          aria-hidden="true"
        >{{ prefix }}</span>
        <span
          class="truncate"
          :aria-hidden="selectedOption?.short ? true : undefined"
        >{{ selectedOption?.short ?? selectedLabel }}</span>
        <span
          v-if="selectedOption?.short"
          class="sr-only"
        >{{ selectedLabel }}</span>
      </SelectTrigger>
      <SelectPortal :to="portalTarget">
        <SelectContent
          position="popper"
          :side-offset="4"
          :collision-padding="16"
          :class="[
            listClasses,
            'max-h-[min(320px,var(--reka-select-content-available-height))] min-w-[var(--reka-select-trigger-width)]',
          ]"
        >
          <SelectScrollUpButton class="flex h-6 items-center justify-center text-ink-muted">
            <ChevronUp
              class="size-4"
              aria-hidden="true"
            />
          </SelectScrollUpButton>
          <SelectViewport class="p-1">
            <SelectItem
              v-for="option in options"
              :key="option.value"
              :value="toItem(option.value)"
              :data-value="option.value"
              :disabled="option.disabled"
              :class="itemClasses"
            >
              <SelectItemText>{{ option.label }}</SelectItemText>
              <span
                v-if="option.description"
                :class="descriptionClasses"
              >{{ option.description }}</span>
              <SelectItemIndicator :class="indicatorClasses">
                <Check
                  class="size-4"
                  aria-hidden="true"
                />
              </SelectItemIndicator>
            </SelectItem>
          </SelectViewport>
          <SelectScrollDownButton class="flex h-6 items-center justify-center text-ink-muted">
            <ChevronDown
              class="size-4"
              aria-hidden="true"
            />
          </SelectScrollDownButton>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>
    <input
      v-if="!native && (formName || isRequired)"
      type="text"
      :name="formName"
      :value="model ?? ''"
      :required="isRequired"
      :disabled="isDisabled"
      tabindex="-1"
      autocomplete="off"
      aria-hidden="true"
      class="sr-only"
      @focus="focusControl"
    >
    <span
      v-if="showClear"
      class="absolute right-8 top-1/2 flex -translate-y-1/2"
    >
      <IconButton
        :label="clearLabel"
        @click="clear"
      >
        <X
          class="size-4"
          aria-hidden="true"
        />
      </IconButton>
    </span>
    <ChevronDown
      class="pointer-events-none absolute right-3 size-4 text-ink-muted"
      aria-hidden="true"
    />
  </div>
</template>
