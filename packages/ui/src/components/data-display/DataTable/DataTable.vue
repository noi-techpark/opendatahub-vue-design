<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts" generic="Row extends Record<string, unknown>">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { focusRing, wrapAnywhere } from '../../../utils/classes'
import { useMediaQuery } from '../../../utils/useMediaQuery'

/**
 * Where a column goes when a row turns into a card below `md`:
 * `title` is the card heading, `meta` an unlabelled inline fact on the line under it, `field` a
 * labelled row, `hidden` is left out.
 */
export type DataTableMobileRole = 'title' | 'meta' | 'field' | 'hidden'

/** Where a `cell-*` slot is rendered; lets a cell draw a compact variant in a card. */
export type DataTableCellPlacement = 'cell' | DataTableMobileRole

export interface DataTableColumn {
  /** Property of each row shown in this column; also names the `cell-<key>` slot and keys the column. */
  key: string
  /** Column header text, and the field name in a mobile card; a user-facing string, pass a translation. */
  label: string
  /** Tailwind width/alignment classes for the table cell, e.g. `w-[22%]`. */
  class?: string
  /**
   * Alias of `mobile: 'title'`, kept for older callers; ignored when `mobile` is set.
   */
  primary?: boolean
  /**
   * Role in the mobile card. Cards stay scannable only when few columns survive: aim for one title,
   * one `meta` line of short facts (a cell whose row value is empty is skipped there), at most two `field` rows, and `hidden` for the rest, which stays
   * visible in the wide table. Unset: the first column is the title when no column claims it, every
   * other column is a `field`.
   */
  mobile?: DataTableMobileRole
}

const props = withDefaults(
  defineProps<{
    /** Column order and headers; also the keys read from each row. */
    columns: DataTableColumn[]
    /** Data objects, one per row; a cell shows `row[column.key]` unless a `cell-*` slot replaces it. */
    rows: Row[]
    /** Property of a row that is unique among the rows. */
    rowKey: keyof Row & string
    /** Accessible name of the table; not drawn. */
    caption: string
    /** Screen-reader header of the actions column, which has no visible heading; pass a translation. */
    actionsLabel?: string
    /** Width classes of the actions column, for rows that carry more than a menu. */
    actionsClass?: string
    /** Tighter cells and smaller text, for tables with many columns next to a sidebar. */
    dense?: boolean
    /** Tailwind `min-w-*` class of the wide table; below it the table scrolls sideways. */
    minWidth?: string
    /**
     * The whole row opens its page. A cell holds the real link, marked `data-row-link`, which stays the
     * one link keyboard and screen-reader users reach; a click elsewhere in the row (or card) is passed
     * to it, unless it lands on a control of the row or ends a text selection, so text can still be
     * selected and nested buttons and links keep working. Rows shade on hover.
     */
    linkedRows?: boolean
    /** A tint for rows that need attention: `warning` for rows on request, for example. Returns nothing for an ordinary row. */
    rowTone?: (row: Row) => 'warning' | undefined
    /** `aria-level` of each card's title below `md`; match it to the heading above the table so the outline has no gaps. */
    cardHeadingLevel?: 2 | 3 | 4 | 5 | 6
  }>(),
  { actionsLabel: 'Actions', actionsClass: 'w-14', minWidth: 'min-w-[720px]', cardHeadingLevel: 3, rowTone: undefined },
)

defineSlots<{
  /**
   * Custom cell for the column whose key follows `cell-`, e.g. `cell-status`; `value` is the raw cell
   * value. Falls back to the plain value. `placement` is `cell` in the table and the column's role in
   * a card: `meta` cells sit inline among other facts, so draw them as short plain text.
   */
  [cell: `cell-${string}`]: (props: { row: Row; value: unknown; placement: DataTableCellPlacement }) => unknown
  /**
   * Per-row controls; adds an unlabelled last column, or the top-right corner of a card. `placement`
   * is `card` below `md`, where there is room for one primary action beside the title and the rest
   * belongs in an overflow menu.
   */
  actions?: (props: { row: Row; placement: 'row' | 'card' }) => unknown
  /** Message shown in place of the rows when `rows` is empty. */
  empty?: () => unknown
  /** Full-width strip under the table, e.g. pagination or a total; drawn only when provided. */
  footer?: () => unknown
}>()

// Matches Tailwind's `md`; the table mounts in one layout only so cell slots are never rendered twice.
const isWide = useMediaQuery('(min-width: 768px)')

// A scrolling area is unreachable by keyboard unless it takes focus itself, but an always-focusable
// frame would add a pointless tab stop (and a nameless region) to every table that fits.
const frame = ref<HTMLElement>()
const table = ref<HTMLElement>()
const scrolls = ref(false)
let observer: ResizeObserver | undefined

function measure() {
  const el = frame.value
  scrolls.value = !!el && el.scrollWidth > el.clientWidth
}

function observe() {
  observer?.disconnect()
  for (const el of [frame.value, table.value]) if (el) observer?.observe(el)
  measure()
}

onMounted(() => {
  if (typeof ResizeObserver !== 'undefined') observer = new ResizeObserver(measure)
  observe()
})
watch(table, observe, { flush: 'post' })
onBeforeUnmount(() => observer?.disconnect())

function roleOf(column: DataTableColumn): DataTableMobileRole {
  const explicit = column.mobile ?? (column.primary ? 'title' : undefined)
  if (explicit) return explicit
  const titleClaimed = props.columns.some((c) => (c.mobile ?? (c.primary ? 'title' : undefined)) === 'title')
  return !titleClaimed && column === props.columns[0] ? 'title' : 'field'
}

const inRole = (role: DataTableMobileRole) => computed(() => props.columns.filter((c) => roleOf(c) === role))
const titleColumns = inRole('title')
const metaColumns = inRole('meta')
const fieldColumns = inRole('field')

const controls = 'a, button, input, select, textarea, summary, label, [role="button"], [role="link"], [role="checkbox"]'

function openRow(event: MouseEvent) {
  const row = event.currentTarget as HTMLElement
  const target = event.target as Element | null
  const control = target?.closest(controls)
  if (control && row.contains(control)) return
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (window.getSelection()?.toString()) return
  row.querySelector<HTMLElement>('[data-row-link]')?.click()
}

const toneClasses = { warning: 'bg-warning-soft/20 hover:bg-warning-soft/40' }

function rowClasses(row: Row) {
  const tone = props.rowTone?.(row)
  if (tone) return toneClasses[tone]
  return props.linkedRows ? 'hover:bg-surface-sunken' : ''
}

/** Meta cells with no value in the row are skipped even when a slot would draw something, so no stray separator is left. */
function hasContent(column: DataTableColumn, row: Row) {
  const value = row[column.key]
  return value !== undefined && value !== null && value !== ''
}
</script>

<template>
  <div
    ref="frame"
    :class="['overflow-x-auto overflow-y-hidden rounded-control border border-line bg-surface', focusRing]"
    :role="scrolls ? 'region' : undefined"
    :aria-label="scrolls ? caption : undefined"
    :tabindex="scrolls ? 0 : undefined"
  >
    <table
      v-if="isWide"
      ref="table"
      :class="['w-full table-fixed border-collapse text-left', wrapAnywhere, minWidth, dense ? 'text-body-sm' : 'text-body']"
    >
      <caption class="sr-only">
        {{ caption }}
      </caption>
      <thead class="bg-surface-muted text-body-sm">
        <tr>
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
            :class="[dense ? 'px-3' : 'px-4', 'py-2.5 font-bold', column.class]"
          >
            {{ column.label }}
          </th>
          <th
            v-if="$slots.actions"
            scope="col"
            :class="[dense ? 'px-3' : 'px-4', 'py-2.5', actionsClass]"
          >
            <span class="sr-only">{{ actionsLabel }}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="String(row[rowKey])"
          :class="['border-t border-line', linkedRows ? 'cursor-pointer' : '', rowClasses(row)]"
          @click="linkedRows && openRow($event)"
        >
          <td
            v-for="column in columns"
            :key="column.key"
            :class="[dense ? 'px-3 py-3' : 'px-4 py-3.5', 'align-middle']"
          >
            <slot
              :name="`cell-${column.key}`"
              :row="row"
              :value="row[column.key]"
              placement="cell"
            >
              {{ row[column.key] }}
            </slot>
          </td>
          <td
            v-if="$slots.actions"
            class="px-2 py-2 text-right align-middle"
          >
            <slot
              name="actions"
              :row="row"
              placement="row"
            />
          </td>
        </tr>
        <tr v-if="!rows.length">
          <td
            :colspan="columns.length + ($slots.actions ? 1 : 0)"
            class="px-4 py-8 text-center text-ink-muted"
          >
            <slot name="empty" />
          </td>
        </tr>
      </tbody>
    </table>

    <ul
      v-else
      :aria-label="caption"
    >
      <li
        v-for="(row, index) in rows"
        :key="String(row[rowKey])"
        :class="['px-4 py-4', index > 0 ? 'border-t border-line' : '', linkedRows ? 'cursor-pointer' : '', rowClasses(row)]"
        @click="linkedRows && openRow($event)"
      >
        <div class="flex items-start justify-between gap-3">
          <div
            role="heading"
            :aria-level="cardHeadingLevel"
            class="min-w-0 flex-1 break-words font-bold"
          >
            <template
              v-for="column in titleColumns"
              :key="column.key"
            >
              <slot
                :name="`cell-${column.key}`"
                :row="row"
                :value="row[column.key]"
                placement="title"
              >
                {{ row[column.key] }}
              </slot>
            </template>
          </div>
          <div
            v-if="$slots.actions"
            class="-mr-2 -mt-1 shrink-0"
          >
            <slot
              name="actions"
              :row="row"
              placement="card"
            />
          </div>
        </div>
        <div
          v-if="metaColumns.some((c) => hasContent(c, row))"
          class="mt-1 break-words text-body-sm text-ink-muted"
        >
          <template
            v-for="(column, i) in metaColumns.filter((c) => hasContent(c, row))"
            :key="column.key"
          >
            <span
              v-if="i > 0"
              aria-hidden="true"
            > · </span>
            <span>
              <slot
                :name="`cell-${column.key}`"
                :row="row"
                :value="row[column.key]"
                placement="meta"
              >
                {{ row[column.key] }}
              </slot>
            </span>
          </template>
        </div>
        <dl
          v-if="fieldColumns.length"
          class="mt-3 flex flex-col gap-3 text-body"
        >
          <div
            v-for="column in fieldColumns"
            :key="column.key"
            class="min-w-0"
          >
            <dt class="text-caption text-ink-muted">
              {{ column.label }}
            </dt>
            <dd class="mt-0.5 min-w-0 break-words">
              <slot
                :name="`cell-${column.key}`"
                :row="row"
                :value="row[column.key]"
                placement="field"
              >
                {{ row[column.key] }}
              </slot>
            </dd>
          </div>
        </dl>
      </li>
      <li
        v-if="!rows.length"
        class="px-4 py-8 text-center text-ink-muted"
      >
        <slot name="empty" />
      </li>
    </ul>

    <div
      v-if="$slots.footer"
      class="border-t border-line px-4 py-3"
    >
      <slot name="footer" />
    </div>
  </div>
</template>
