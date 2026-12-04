<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Check } from '@lucide/vue'
import {
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxViewport,
} from 'reka-ui'
import { computed, nextTick, ref, watch } from 'vue'
import { fillTemplate } from '../../../utils/fillTemplate'
import { descriptionClasses, indicatorClasses, itemClasses, listClasses } from './classes'
import { fromItem, toItem } from './option'
import type { SelectOption } from './option'
import { fold, foldQuery, splitMatch } from './search'
import { useListPortal } from './useListPortal'

const props = defineProps<{
  id: string
  /** Accessible name of the list. */
  label: string
  options: SelectOption[]
  /** The bordered control the list lines up with and whose dialog it opens in. */
  control: HTMLElement | null
  to?: string | HTMLElement
  prefix?: string
  disabled: boolean
  required: boolean
  /** Left padding of whatever comes first, the prefix or the text. */
  startClass: string
  endClass: string
  allowCustom: boolean
  emptyText: string
  customLabel: string
  moreLabel: string
}>()

defineOptions({ inheritAttrs: false })

const model = defineModel<string>()
const emit = defineEmits<{ search: [text: string] }>()

// Past this many matches the list stops growing and asks for more letters: a thousand mounted rows
// make every keystroke slow, and nobody scrolls through them.
const MAX_ROWS = 100
// A value no option can have, for the row that keeps the typed text.
const CUSTOM = '\u0000custom'
// The primitive hides the viewport's scrollbar, the only sign that a long list goes on.
const markClasses = 'rounded-inner bg-environment/40 text-inherit'
const viewportClasses = 'overscroll-contain p-1 ![scrollbar-width:thin]'

const open = ref(false)
const typed = ref('')
// Set by a keystroke or the end of a composition, so the next text the primitive reports is typed, not
// the chosen label it puts back. The primitive holds the text back while an input method composes.
let typing = false
// Why the list is closing: a pick and Escape settle the value themselves, any other close keeps what was typed.
let closing: 'pick' | 'escape' | null = null
const input = ref<{ $el: HTMLInputElement } | null>(null)
const root = ref<{ highlightedElement?: HTMLElement; highlightFirstItem?: () => void } | null>(null)
const { portalTarget, onOpenChange: guardDialog } = useListPortal(
  () => props.control,
  () => props.to,
)

const foldedLabels = computed(() => props.options.map((option) => fold(option.label)))
const foldedDescriptions = computed(() => props.options.map((option) => fold(option.description ?? '')))
const query = computed(() => foldQuery(typed.value))
const selectedIndex = computed(() => props.options.findIndex((option) => option.value === model.value))

// An option whose label is exactly what was typed comes first, so Enter takes it rather than the
// first label that merely contains the text: written alike before equal once folded, then the rest.
function rank(index: number): number {
  const option = props.options[index]!
  if (option.disabled) return 2
  if (option.label === typed.value.trim()) return 0
  return foldedLabels.value[index]!.text === query.value ? 1 : 2
}

const matches = computed(() => {
  const indexes = props.options.map((_, index) => index)
  if (!query.value) return indexes
  const found = indexes.filter(
    (index) => foldedLabels.value[index]!.text.includes(query.value) || foldedDescriptions.value[index]!.text.includes(query.value),
  )
  return found.sort((a, b) => rank(a) - rank(b))
})
// The chosen option stays in an unfiltered list even past the cap, so the list opens on it, checked.
const shown = computed(() => {
  const first = matches.value.slice(0, MAX_ROWS)
  if (query.value || selectedIndex.value < MAX_ROWS) return first
  return [selectedIndex.value, ...first.slice(0, MAX_ROWS - 1)]
})
const rows = computed(() =>
  shown.value.map((index) => {
    const option = props.options[index]!
    // The primitive memoises a row's content, so a changed label or description needs a new row.
    const key = [option.value, option.label, option.description ?? ''].join('\u0000')
    return {
      key,
      option,
      parts: splitMatch(foldedLabels.value[index]!, option.label, query.value),
      descriptionParts: option.description ? splitMatch(foldedDescriptions.value[index]!, option.description, query.value) : null,
    }
  }),
)
const hiddenCount = computed(() => matches.value.length - rows.value.length)
// With custom values allowed, typed text is an option only when written exactly like its label: a value
// such as a path or an id differs from an option by case alone and must not be swapped for it.
const exactOption = (text: string) => {
  const trimmed = text.trim()
  const folded = foldQuery(trimmed)
  return props.options.find(
    (option, index) =>
      !option.disabled && (props.allowCustom ? option.label === trimmed : foldedLabels.value[index]!.text === folded),
  )
}
const customText = computed(() => {
  const text = typed.value.trim()
  return props.allowCustom && text && !exactOption(text) ? text : ''
})
const isEmpty = computed(() => !rows.value.length && !customText.value)
const moreText = computed(() =>
  hiddenCount.value > 0 ? fillTemplate(props.moreLabel, { count: String(hiddenCount.value) }) : '',
)
const status = computed(() => (!open.value ? '' : isEmpty.value ? props.emptyText : moreText.value))

const selected = computed(() => props.options[selectedIndex.value])
const closedText = computed(() => selected.value?.label ?? (props.allowCustom ? (model.value ?? '') : ''))
const inputText = ref(closedText.value)
const field = () => input.value?.$el

watch(closedText, (text) => {
  if (!open.value) inputText.value = text
})

// New letters start again at the first row; rows replaced under the highlight hand it to the first one.
watch(
  [query, rows],
  async ([now], [before]) => {
    if (!open.value) return
    await nextTick()
    if (now !== before || !root.value?.highlightedElement?.isConnected) root.value?.highlightFirstItem?.()
  },
  { flush: 'post' },
)

function onOpenChange(value: boolean) {
  open.value = value
  guardDialog(value)
  if (value) {
    closing = null
    // Typing into the closed field opens the list after the text arrived; any other way of opening
    // leaves the chosen label in the field.
    const el = field()
    typed.value = el && el.value !== closedText.value ? el.value : ''
    if (!typed.value) nextTick(() => el?.select())
    return
  }
  if (props.allowCustom && !closing) commit(field()?.value ?? '')
  closing = null
}

function onText(text: string) {
  inputText.value = text
  if (!typing) return
  typing = false
  typed.value = text
  emit('search', text)
}

function onKeydown(event: KeyboardEvent) {
  if (event.target !== field()) return
  // The primitive takes Home and End for the list; stopped before they reach it, they move the caret.
  if (event.key === 'Home' || event.key === 'End') event.stopPropagation()
  else if (event.key === 'Escape') closing = 'escape'
  // An Enter with no row to pick must not submit the form around the field.
  else if (event.key === 'Enter' && open.value && !event.isComposing) event.preventDefault()
}

// A press on the list must not take the focus from the field, or a picked row leaves it on the page.
function keepFieldFocus(event: MouseEvent) {
  event.preventDefault()
}

function onPick(value: unknown) {
  model.value = value === CUSTOM ? customText.value : fromItem(value as string)
  const el = field()
  if (el && document.activeElement !== el) el.focus()
}

function commit(text: string) {
  if (text === closedText.value) return
  const trimmed = text.trim()
  const value = trimmed ? (exactOption(trimmed)?.value ?? trimmed) : undefined
  if (value !== model.value) model.value = value
}

function onBlur() {
  if (props.allowCustom && !open.value) commit(field()?.value ?? '')
}

defineExpose({ focus: () => field()?.focus() })
</script>

<template>
  <ComboboxRoot
    ref="root"
    :model-value="model === undefined ? undefined : toItem(model)"
    :disabled="disabled"
    open-on-click
    ignore-filter
    class="flex h-full min-w-0 flex-1 items-center"
    @keydown.capture="onKeydown"
    @input.capture="typing = true"
    @compositionend.capture="typing = true"
    @update:model-value="onPick"
    @update:open="onOpenChange"
  >
    <span
      v-if="prefix"
      :class="['shrink-0 pr-1', startClass]"
      aria-hidden="true"
      @click="field()?.focus()"
    >{{ prefix }}</span>
    <ComboboxInput
      :id="id"
      ref="input"
      :model-value="inputText"
      v-bind="$attrs"
      :display-value="() => closedText"
      :disabled="disabled"
      :aria-required="required ? true : undefined"
      :data-value="model"
      :class="[
        'h-full min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-subtle disabled:cursor-not-allowed pointer-coarse:text-body-lg',
        prefix ? '' : startClass,
        endClass,
      ]"
      @update:model-value="onText"
      @blur="onBlur"
    />
    <span
      role="status"
      class="sr-only"
    >{{ status }}</span>
    <ComboboxPortal :to="portalTarget">
      <ComboboxContent
        position="popper"
        :reference="control ?? undefined"
        :side-offset="4"
        :collision-padding="16"
        :aria-label="label"
        :class="[
          listClasses,
          'max-h-[min(320px,var(--reka-combobox-content-available-height))] min-w-[var(--reka-combobox-trigger-width)]',
        ]"
        @mousedown="keepFieldFocus"
      >
        <ComboboxViewport :class="viewportClasses">
          <ComboboxItem
            v-if="customText"
            :value="CUSTOM"
            :text-value="customText"
            data-custom
            :class="itemClasses"
            @select="closing = 'pick'"
          >
            <span class="min-w-0 truncate">{{ fillTemplate(customLabel, { text: customText }) }}</span>
          </ComboboxItem>
          <ComboboxItem
            v-for="row in rows"
            :key="row.key"
            :value="toItem(row.option.value)"
            :text-value="row.option.label"
            :data-value="row.option.value"
            :disabled="row.option.disabled"
            :class="itemClasses"
            @select="closing = 'pick'"
          >
            <span class="min-w-0 truncate">
              <template v-if="row.parts">{{ row.parts[0] }}<mark :class="markClasses">{{ row.parts[1] }}</mark>{{ row.parts[2] }}</template>
              <template v-else>{{ row.option.label }}</template>
            </span>
            <span
              v-if="row.option.description"
              :class="descriptionClasses"
            >
              <template v-if="row.descriptionParts">{{ row.descriptionParts[0] }}<mark :class="markClasses">{{ row.descriptionParts[1] }}</mark>{{ row.descriptionParts[2] }}</template>
              <template v-else>{{ row.option.description }}</template>
            </span>
            <ComboboxItemIndicator :class="indicatorClasses">
              <Check
                class="size-4"
                aria-hidden="true"
              />
            </ComboboxItemIndicator>
          </ComboboxItem>
          <p
            v-if="isEmpty"
            class="px-3 py-2 text-body text-ink-muted"
            aria-hidden="true"
          >
            {{ emptyText }}
          </p>
          <p
            v-if="moreText"
            class="px-3 py-2 text-body-sm text-ink-muted"
            aria-hidden="true"
          >
            {{ moreText }}
          </p>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
