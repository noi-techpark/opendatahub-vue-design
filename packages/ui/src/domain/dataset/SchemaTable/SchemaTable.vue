<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import { wrapAnywhere } from '../../../utils/classes'
import { fillTemplate } from '../../../utils/fillTemplate'
import { useElementSize } from '../../../utils/useElementSize'
import TypeBadge from '../TypeBadge/TypeBadge.vue'
import MarkedText from './MarkedText.vue'
import SchemaFieldDetails from './SchemaFieldDetails.vue'

export interface SchemaValue {
  /** The value as written in the data. */
  value: string
  /** How many records hold it. */
  count: number
}

export interface SchemaField {
  /** Dotted path, unique in the schema; it is the name of the field in the details, in the copied path and in `open`. */
  id: string
  /** Field name as written in the data, drawn in monospace; the part a reader needs inside its parent. */
  name: string
  /** Short explanation, always visible next to the name. */
  description?: string
  /** Data type shown in the type badge, e.g. `string` or `list of objects`. */
  type: string
  /** Storage type shown in the details, e.g. `float64`. */
  subtype?: string
  /** Marks a field that has nested fields; its name is drawn bold. The nested fields are rows of their own. */
  group?: 'object' | 'array'
  /** `id` of the field this one is nested in; the table indents by it. A field whose parent is not in `fields` is drawn at the top level. */
  parent?: string
  /** Share of records without a value, 0–100. 100 reads as a field without data; undefined leaves the Filled cell empty. */
  nullPercent?: number
  /** Distinct-value count shown in the details; pass a pre-formatted string for large numbers. */
  distinct?: number | string
  /** Strikes the name through and adds the deprecated label. */
  deprecated?: boolean
  /** The most frequent values with their counts, most frequent first, shown in the details. */
  topValues?: SchemaValue[]
  /** How many values the analysis counted when `topValues` holds only the most frequent of them. */
  topValuesTotal?: number
}

/** Every string the table writes itself. `{name}` marks a value the table fills in. Pass translations. */
export interface SchemaTableLabels {
  /** Column heading. */
  field: string
  /** Column heading. */
  type: string
  /** Column heading of the share of records that hold a value. */
  filled: string
  /** Column heading. */
  description: string
  /** Replaces the Filled bar of a field that no record holds a value for. */
  noData: string
  /** Marks a deprecated field next to its name. */
  deprecated: string
  /** Tooltip of the details button of a closed row. */
  details: string
  /** Tooltip of the details button of the open row. */
  hideDetails: string
  /** Accessible name of the details button: `{path}`. */
  detailsFor: string
  /** Link-style button that copies the field's path. */
  copyPath: string
  /** Link-style button that copies `linkFor(id)`. */
  copyLink: string
  /** Shown on the copy button after a successful copy. */
  copied: string
  /** Shown on the copy button when the clipboard refused the copy. */
  copyFailed: string
  /** Distinct values when there is one: `{count}`. */
  distinctOne: string
  /** Distinct values otherwise: `{count}`. */
  distinctOther: string
  /** Heading of the most frequent values. */
  topValues: string
  /** After that heading when only the most frequent values were kept: `{shown}` and `{total}`. */
  topValuesKept: string
  /** Button that lists every kept value: `{count}`. */
  showAllValues: string
  /** Button that goes back to the first values. */
  showFewerValues: string
}

const defaultLabels: SchemaTableLabels = {
  field: 'Field',
  type: 'Type',
  filled: 'Filled',
  description: 'Description',
  noData: 'no data',
  deprecated: 'Deprecated',
  details: 'Details',
  hideDetails: 'Hide details',
  detailsFor: 'Details for {path}',
  copyPath: 'Copy path',
  copyLink: 'Copy link',
  copied: 'Copied',
  copyFailed: 'Copy failed',
  distinctOne: '{count} distinct value',
  distinctOther: '{count} distinct values',
  topValues: 'Most frequent values',
  topValuesKept: 'first {shown} of {total} kept',
  showAllValues: 'Show all {count} values',
  showFewerValues: 'Show fewer values',
}

// Below this container width a row takes two lines: name, filled, type and details button, then the description.
// The wide grid keeps 536px for its fixed columns, the name's 220px minimum and the gaps; at 760px the description still gets about 216px.
const COMPACT_BELOW = 760
const INDENT_WIDE = 16
const INDENT_COMPACT = 12
// Deeper fields indent no further, so a deeply nested name keeps room.
const MAX_INDENT_DEPTH = 6
// A filled share below this rounds to 0% in the cell; it reads as "<0.1%" instead.
const TINY_FILL = 0.05
const FILL_FLOOR = 0.1

const props = withDefaults(
  defineProps<{
    /** The rows to draw, in reading order, each nested field after its parent. The table draws every one of them, expanded; a page that filters passes the matching rows with the fields that lead to them. */
    fields: SchemaField[]
    /** Accessible name of the table; pass a translation. */
    caption?: string
    /** Column headings and the other strings the table writes; labels left out keep their English default. */
    labels?: Partial<SchemaTableLabels>
    /** BCP 47 locale of counts; the browser's when unset. */
    locale?: string
    /** Text to mark in names and descriptions wherever it occurs, ignoring case, for a search match. */
    highlight?: string
    /** Builds the link that Copy link copies, from the field's `id`; the page knows its own URL scheme. Without it the button is not drawn. */
    linkFor?: (id: string) => string
    /** Brings this field's row to the middle of the view when it is set or first shown. */
    scrollTo?: string
  }>(),
  {
    caption: 'Fields of the distribution',
    labels: () => ({}),
    locale: undefined,
    highlight: '',
    linkFor: undefined,
    scrollTo: undefined,
  },
)

defineSlots<{
  /** Next to the Field column heading, such as a help button that explains the notation of the names; keep it small. */
  'field-help'?: () => unknown
}>()

/** `id` of the field whose details are open, or undefined; set it to open a field, such as one a link points at. */
const open = defineModel<string | undefined>('open', { default: undefined })

const root = ref<HTMLElement>()
const { width } = useElementSize(root)
const compact = computed(() => width.value > 0 && width.value < COMPACT_BELOW)

const text = computed(() => ({ ...defaultLabels, ...props.labels }))
const number = computed(() => new Intl.NumberFormat(props.locale))
const plurals = computed(() => new Intl.PluralRules(props.locale))
const formatNumber = (value: number) => number.value.format(value)
const plural = (count: number) => (plurals.value.select(count) === 'one' ? 'one' : 'other')

const percent = computed(() => new Intl.NumberFormat(props.locale, { style: 'percent', maximumFractionDigits: 1 }))
const formatFilled = (filled: number) =>
  filled < TINY_FILL ? `<${percent.value.format(FILL_FLOOR / 100)}` : percent.value.format(filled / 100)

const rows = computed(() => {
  const depths = new Map<string, number>()
  return props.fields.map((field) => {
    const depth = field.parent === undefined ? 0 : (depths.get(field.parent) ?? -1) + 1
    depths.set(field.id, depth)
    const filled = field.nullPercent === undefined ? undefined : Math.max(0, 100 - field.nullPercent)
    return { field, depth, indent: Math.min(depth, MAX_INDENT_DEPTH), filled, empty: field.nullPercent !== undefined && field.nullPercent >= 100 }
  })
})

// One details row exists at a time, so one id serves them all.
const detailsId = `${useId()}-details`

function toggle(id: string) {
  open.value = open.value === id ? undefined : id
}

// A click on a button or link inside the row does its own job, and a drag that selects text must not collapse the details.
function onRowClick(event: MouseEvent, id: string) {
  if ((event.target as Element).closest('button, a, input, select, textarea')) return
  if (window.getSelection()?.toString()) return
  toggle(id)
}

const elements = new Map<string, Element>()
const track = (id: string, element: unknown) => {
  if (element instanceof Element) elements.set(id, element)
  else elements.delete(id)
}

const shownTarget = computed(() => props.scrollTo !== undefined && props.fields.some((field) => field.id === props.scrollTo))
let scrolledTo: string | undefined
watch(
  [() => props.scrollTo, shownTarget],
  async ([target, shown]) => {
    if (target === undefined) {
      scrolledTo = undefined
      return
    }
    if (!shown || scrolledTo === target) return
    scrolledTo = target
    await nextTick()
    elements.get(target)?.scrollIntoView({ block: 'center' })
  },
  { immediate: true, flush: 'post' },
)

const WIDE_COLUMNS = 'grid-cols-[minmax(220px,30%)_116px_104px_minmax(0,1fr)_24px] gap-x-3.5'
const COMPACT_COLUMNS = 'grid-cols-[minmax(0,1fr)_auto_auto_20px] gap-x-2'
const guide =
  'bg-[repeating-linear-gradient(to_right,transparent_0_7px,rgb(var(--color-line))_7px_8px,transparent_8px_16px)]'

// The button is 20px so a row stays 31px. Its hit area reaches the row's own padding above and below and 20px to the left, never into a
// neighbouring row or past the table's right edge; the row's click handler covers the rest of the row.
const infoButton =
  "relative inline-flex size-5 items-center justify-center rounded-full border p-0 before:absolute before:-inset-y-1.5 before:-left-5 before:-right-[3px] before:content-[''] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
const infoTip =
  "after:pointer-events-none after:absolute after:bottom-[calc(100%+6px)] after:right-0 after:z-10 after:whitespace-nowrap after:rounded-inner after:bg-ink after:px-2 after:py-[3px] after:font-sans after:text-caption after:text-surface after:opacity-0 after:transition-opacity after:content-[attr(data-tip)] hover:after:opacity-100 focus-visible:after:opacity-100"
</script>

<template>
  <div
    ref="root"
    role="table"
    :aria-label="caption"
    :data-layout="compact ? 'compact' : 'wide'"
    :class="['w-full', wrapAnywhere]"
  >
    <div role="rowgroup">
      <div
        role="row"
        :class="[
          'items-center border-b border-line text-caption font-bold text-ink-muted',
          !compact ? `grid px-2 py-1.5 ${WIDE_COLUMNS}` : $slots['field-help'] ? 'flex px-1 py-1.5' : 'sr-only',
        ]"
      >
        <div role="columnheader">
          {{ text.field }}
          <slot name="field-help" />
        </div>
        <div
          role="columnheader"
          :class="compact ? 'sr-only' : ''"
        >{{ text.type }}</div>
        <div
          role="columnheader"
          :class="compact ? 'sr-only' : ''"
        >{{ text.filled }}</div>
        <div
          role="columnheader"
          :class="compact ? 'sr-only' : ''"
        >{{ text.description }}</div>
        <div
          role="columnheader"
          class="sr-only"
        >{{ text.details }}</div>
      </div>
    </div>
    <div role="rowgroup">
      <template
        v-for="{ field, indent, filled, empty } in rows"
        :key="field.id"
      >
        <div
          :ref="(element) => track(field.id, element)"
          role="row"
          :data-field="field.id"
          :class="[
            'group grid cursor-pointer items-center border-b py-[5px] text-body-sm leading-5 hover:bg-surface-sunken',
            compact ? `${COMPACT_COLUMNS} pr-1` : `${WIDE_COLUMNS} px-2`,
            open === field.id
              ? 'border-b-transparent bg-surface-sunken shadow-[inset_3px_0_0_rgb(var(--color-accent))]'
              : 'border-line',
          ]"
          :style="compact ? { paddingLeft: `${indent * INDENT_COMPACT + 4}px` } : undefined"
          @click="onRowClick($event, field.id)"
        >
          <div
            role="cell"
            :class="[
              'flex min-w-0 items-center self-stretch font-mono',
              compact ? 'col-start-1 row-start-1' : '',
              empty ? 'text-ink-muted' : '',
            ]"
          >
            <span
              v-if="!compact && indent > 0"
              aria-hidden="true"
              :class="['-my-[5px] flex-none self-stretch', guide]"
              :style="{ width: `${indent * INDENT_WIDE}px` }"
            />
            <component
              :is="field.deprecated ? 's' : 'span'"
              :class="['px-0.5 decoration-ink-muted', field.group ? 'font-bold' : '', field.deprecated ? 'text-ink-muted' : '']"
            >
              <MarkedText
                :text="field.name"
                :needle="highlight"
              />
            </component>
            <span
              v-if="field.deprecated"
              class="ml-1.5 flex-none font-sans text-tag uppercase text-danger"
            >{{ text.deprecated }}</span>
          </div>
          <div
            role="cell"
            :class="['flex justify-self-start', compact ? 'col-start-3 row-start-1' : '']"
          >
            <TypeBadge :type="field.type" />
          </div>
          <div
            role="cell"
            :class="[
              'flex items-center tabular-nums',
              compact ? 'col-start-2 row-start-1 gap-1.5 text-caption' : 'gap-2',
              empty ? 'text-ink-muted' : '',
            ]"
          >
            <template v-if="empty">{{ text.noData }}</template>
            <template v-else-if="filled !== undefined">
              <span
                aria-hidden="true"
                :class="['h-1 flex-none overflow-hidden rounded-full bg-line', compact ? 'w-7' : 'w-10']"
              >
                <span
                  class="block h-full min-w-0.5 bg-accent"
                  :style="{ width: `${filled}%` }"
                />
              </span>
              {{ formatFilled(filled) }}
            </template>
          </div>
          <div
            role="cell"
            :class="['min-w-0 text-ink-muted', compact ? 'col-span-4 row-start-2' : '']"
          >
            <MarkedText
              :text="field.description ?? ''"
              :needle="highlight"
            />
          </div>
          <div
            role="cell"
            :class="['flex justify-self-end', compact ? 'col-start-4 row-start-1' : '']"
          >
            <button
              type="button"
              :aria-label="fillTemplate(text.detailsFor, { path: field.id })"
              :aria-expanded="open === field.id"
              :aria-controls="open === field.id ? detailsId : undefined"
              :data-tip="open === field.id ? text.hideDetails : text.details"
              :class="[
                infoButton,
                infoTip,
                open === field.id
                  ? 'border-ink bg-ink text-surface'
                  : 'border-ink-subtle bg-surface text-ink-muted hover:border-ink hover:text-ink group-hover:border-ink group-hover:text-ink',
              ]"
              @click="toggle(field.id)"
            >
              <span
                aria-hidden="true"
                class="font-serif text-body-sm font-bold italic leading-none"
              >i</span>
            </button>
          </div>
        </div>
        <div
          v-if="open === field.id"
          :id="detailsId"
          role="row"
          class="block border-b border-line bg-surface-sunken"
        >
          <SchemaFieldDetails
            :field="field"
            :labels="text"
            :link="linkFor?.(field.id)"
            :indent="compact ? indent * INDENT_COMPACT + 8 : indent * INDENT_WIDE + 26"
            :format="formatNumber"
            :plural="plural"
          />
        </div>
      </template>
    </div>
  </div>
</template>
