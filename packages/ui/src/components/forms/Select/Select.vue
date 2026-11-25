<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Check, ChevronDown, ChevronUp } from '@lucide/vue'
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
import { computed, onBeforeUnmount, ref, useAttrs, useId } from 'vue'
import type { Component } from 'vue'
import { useMediaQuery } from '../../../utils/useMediaQuery'

export interface SelectOption {
  /** Identifier written to the model when the option is chosen. */
  value: string
  /** Visible text of the option. */
  label: string
  /** Shows the option but makes it unselectable. */
  disabled?: boolean
  /** Shorter text for the closed control, such as a language code; the list and screen readers keep `label`. */
  short?: string
}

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

// Touch screens keep the operating system's picker; every other pointer gets the designed list.
const native = useMediaQuery('(pointer: coarse)')
const isDisabled = computed(() => attrs.disabled !== undefined && attrs.disabled !== false)
const selectedOption = computed(() => props.options.find((option) => option.value === model.value))
const selectedLabel = computed(() => selectedOption.value?.label ?? '')
// The primitive reserves the empty string for "no selection", so an option with that value travels under a stand-in.
const EMPTY = '\u0000empty'
const toItem = (value: string | undefined) => (value === '' ? EMPTY : value)
const fromItem = (value: string | undefined) => (value === EMPTY ? '' : value)
const triggerAttrs = computed(() => {
  const { id: _id, disabled: _disabled, name: _name, required: _required, ...rest } = attrs
  return rest
})

// The primitive's own form field (it needs a name, which it is not given) would submit the stand-in and ignore `required`, so the form gets this one.
const formName = computed(() => (typeof attrs.name === 'string' && attrs.name ? attrs.name : undefined))
const isRequired = computed(() => attrs.required !== undefined && attrs.required !== false)
const trigger = ref<{ $el: HTMLElement } | null>(null)
const portalTarget = ref<string | HTMLElement>('body')

let guardedDialog: HTMLDialogElement | null = null

// The Escape that closes the list would also close the modal <dialog> around it, and an app may close
// it on cancel too; the guard listens in the capture phase so it runs first, and stays until the
// next task because the dialog's cancel comes after the list has closed.
function keepDialogOpen(event: Event) {
  event.preventDefault()
  event.stopImmediatePropagation()
}

function releaseDialog() {
  guardedDialog?.removeEventListener('cancel', keepDialogOpen, { capture: true })
  guardedDialog = null
}

function onOpenChange(open: boolean) {
  if (open) {
    const dialog = trigger.value?.$el.closest('dialog') ?? null
    portalTarget.value = props.to ?? dialog ?? 'body'
    releaseDialog()
    if (dialog) {
      guardedDialog = dialog
      dialog.addEventListener('cancel', keepDialogOpen, { capture: true })
    }
  } else if (guardedDialog) {
    setTimeout(releaseDialog, 0)
  }
}

onBeforeUnmount(releaseDialog)

function focusTrigger() {
  trigger.value?.$el.focus()
}

const itemClasses =
  'relative flex min-h-9 [@media(any-pointer:coarse)]:min-h-touch cursor-pointer select-none items-center gap-2 rounded-inner px-3 text-body text-ink outline-none data-[highlighted]:bg-surface-muted data-[state=checked]:font-bold data-[disabled]:cursor-not-allowed data-[disabled]:text-ink-disabled'
</script>

<template>
  <div
    :class="[
      'relative items-center rounded-control border bg-surface text-ink pointer-coarse:min-h-touch',
      'has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-surface-muted has-[:disabled]:text-ink-subtle',
      isInvalid ? 'border-danger' : 'border-line',
      'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
      size === 'lg' ? 'h-[46px] text-ui' : 'h-10 text-body',
      native ? (size === 'lg' ? 'px-4' : 'px-3') : '',
      block ? 'flex w-full' : 'inline-flex',
    ]"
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
        'h-full min-w-0 flex-1 cursor-pointer appearance-none truncate bg-transparent pr-6 outline-none disabled:cursor-not-allowed',
        icon ? 'pl-6' : '',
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
    <SelectRoot
      v-else
      :model-value="toItem(model)"
      :disabled="isDisabled"
      :required="isRequired"
      @update:model-value="model = fromItem($event as string)"
      @update:open="onOpenChange"
    >
      <input
        v-if="formName || isRequired"
        type="text"
        :name="formName"
        :value="model ?? ''"
        :required="isRequired"
        :disabled="isDisabled"
        tabindex="-1"
        autocomplete="off"
        aria-hidden="true"
        class="sr-only"
        @focus="focusTrigger"
      >
      <SelectTrigger
        :id="id"
        ref="trigger"
        v-bind="triggerAttrs"
        :data-value="model"
        :aria-invalid="isInvalid ? true : undefined"
        :class="[
          'flex h-full min-w-0 flex-1 cursor-pointer items-center bg-transparent text-left outline-none disabled:cursor-not-allowed',
          size === 'lg' ? (icon ? 'pl-10 pr-10' : 'pl-4 pr-10') : icon ? 'pl-9 pr-9' : 'pl-3 pr-9',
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
          class="z-50 max-h-[min(320px,var(--reka-select-content-available-height))] min-w-[var(--reka-select-trigger-width)] overflow-hidden rounded-control border border-line-strong bg-surface text-ink shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]"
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
              :value="toItem(option.value) as string"
              :data-value="option.value"
              :disabled="option.disabled"
              :class="itemClasses"
            >
              <SelectItemText>{{ option.label }}</SelectItemText>
              <SelectItemIndicator class="ml-auto flex text-accent">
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
    <ChevronDown
      class="pointer-events-none absolute right-3 size-4 text-ink-muted"
      aria-hidden="true"
    />
  </div>
</template>
