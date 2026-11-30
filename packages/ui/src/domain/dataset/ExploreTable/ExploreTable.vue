<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts" generic="Row extends Record<string, unknown>">
import { wrapAnywhere } from '../../../utils/classes'
import Histogram from '../../../components/data-display/Histogram/Histogram.vue'
import TypeBadge from '../TypeBadge/TypeBadge.vue'

export interface ExploreColumn {
  /** Property of the row shown in this column; also names the `cell-<key>` slot. */
  key: string
  /** Column heading, set in the monospace face. */
  label: string
  /** Data type drawn as a badge under the label. */
  type: string
  /** Distinct values or range, drawn next to the type. */
  summary?: string
  /** Distribution of the column's values, drawn as a small histogram. */
  bars?: number[]
  /** Numbers read better flush right. */
  align?: 'left' | 'right'
  /** Identifiers, numbers and timestamps are set in the monospace face. */
  mono?: boolean
}

defineProps<{
  /** Column definitions in display order; the first one stays pinned while the table scrolls sideways. */
  columns: ExploreColumn[]
  /** Records to show; cells read `row[column.key]`. */
  rows: Row[]
  /** Property of a row that is unique among the rows. */
  rowKey: keyof Row & string
  /** Accessible name of the table, used for its `<caption>` and for the scrollable region around it; not drawn. */
  caption: string
}>()

defineSlots<{
  /** Bar under the table, e.g. a row count or pagination. */
  footer?: () => unknown
  /** Message in place of the rows when `rows` is empty. */
  empty?: () => unknown
  /** Custom content of one cell, named `cell-<column key>`; receives the row and its raw value, and falls back to printing the value. */
  [cell: `cell-${string}`]: (props: { row: Row; value: unknown }) => unknown
}>()
</script>

<template>
  <div class="overflow-hidden rounded-control border border-line bg-surface">
    <div
      class="overflow-x-auto overflow-y-hidden"
      tabindex="0"
      role="region"
      :aria-label="caption"
    >
      <table :class="['w-full min-w-[860px] border-collapse text-left', wrapAnywhere]">
        <caption class="sr-only">
          {{ caption }}
        </caption>
        <thead>
          <tr class="align-top">
            <th
              v-for="(column, index) in columns"
              :key="column.key"
              scope="col"
              :class="[
                'bg-surface-muted px-4 pb-3 pt-3.5 font-normal',
                index === 0 ? 'sticky left-0 z-10 min-w-[120px] border-r border-line' : 'min-w-[140px]',
              ]"
            >
              <span :class="['block font-mono text-body font-bold', column.align === 'right' ? 'text-right' : '']">{{ column.label }}</span>
              <span :class="['mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-caption text-ink-muted', column.align === 'right' ? 'justify-end' : '']">
                <TypeBadge :type="column.type" />
                <span
                  v-if="column.summary"
                  class="whitespace-nowrap"
                >{{ column.summary }}</span>
              </span>
              <Histogram
                v-if="column.bars"
                class="mt-2"
                :values="column.bars"
              />
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in rows"
            :key="String(row[rowKey])"
            class="border-t border-line"
          >
            <td
              v-for="(column, index) in columns"
              :key="column.key"
              :class="[
                'px-4 py-3.5 align-middle text-body',
                column.mono ? 'font-mono text-body-sm' : '',
                column.align === 'right' ? 'text-right' : '',
                index === 0 ? 'sticky left-0 z-10 border-r border-line bg-surface' : '',
              ]"
            >
              <slot
                :name="`cell-${column.key}`"
                :row="row"
                :value="row[column.key]"
              >
                {{ row[column.key] }}
              </slot>
            </td>
          </tr>
          <tr v-if="!rows.length">
            <td
              :colspan="columns.length"
              class="px-4 py-8 text-center text-ink-muted"
            >
              <slot name="empty" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div
      v-if="$slots.footer"
      class="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-body text-ink-muted"
    >
      <slot name="footer" />
    </div>
  </div>
</template>
