<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Bookmark } from '@lucide/vue'
import { computed } from 'vue'
import type { Component } from 'vue'
import { focusRing } from '../../../utils/classes'
import Button from '../../../components/actions/Button/Button.vue'
import DataTable from '../../../components/data-display/DataTable/DataTable.vue'
import type { DataTableColumn } from '../../../components/data-display/DataTable/DataTable.vue'
import IconButton from '../../../components/actions/IconButton/IconButton.vue'
import SmartLink from '../../../components/actions/SmartLink/SmartLink.vue'
import Tag from '../../../components/data-display/Tag/Tag.vue'
import type { DatasetTag } from '../DatasetCard/DatasetCard.vue'

export interface DatasetRow {
  /** Stable key for the row, also sent in the `preview` and `toggle-bookmark` events. */
  id: string
  /** Dataset name; it is the link text of the row. */
  title: string
  /** Destination of the dataset page. */
  href: string
  /** Short summary; only shown in the `list` variant, next to the title. */
  description?: string
  /** Access mode, e.g. Open or Upon request. */
  access: DatasetTag
  /** Lifecycle state; a tone draws it as a badge (deprecated, archived), none as plain text. */
  lifecycle?: { label: string; tone?: DatasetTag['tone'] }
  /** Number of distributions; also the denominator of the known-issue count. */
  distributionCount: number
  /** Format names, shown joined in the table and as tags in the list. */
  formats: string[]
  /** Dataspace or category name of the dataset. */
  category: string
  /** Icon component drawn before the category in the table and as the leading mark in the list. */
  categoryIcon?: Component
  /** Distributions with a known issue; 0 or undefined reads as none. */
  knownIssues?: number
  /** Pre-formatted period the data covers. */
  timeCoverage?: string
  /** Pre-formatted last-update text. */
  updated?: string
  /** Fills the bookmark icon; the table does not change it, so update the row on `toggle-bookmark`. */
  bookmarked?: boolean
}

/** Texts the table draws itself: column headings and button names. */
export interface DatasetTableLabels {
  /** Heading of the title column. */
  dataset: string
  /** Heading of the access column. */
  access: string
  /** Heading of the distributions column; lowercased as the plural noun in the `list` variant. */
  distributions: string
  /** Heading of the category column. */
  category: string
  /** Heading of the known-issues column; lowercased in the "1 of 3 · known issues" phrase. */
  knownIssues: string
  /** Heading of the time-coverage column. */
  timeCoverage: string
  /** Heading of the lifecycle column. */
  lifecycle: string
  /** Heading of the last-update column. */
  updated: string
  /** Cell text when a row has no known issue. */
  none: string
  /** Name of the preview button. */
  preview: string
  /** Name of the preview button on the row being previewed. */
  previewing: string
  /** Accessible name of the bookmark toggle. */
  bookmark: string
  /** Screen-reader heading of the unlabelled actions column. */
  actions: string
  /** Singular noun after a count of 1 in the `list` variant. */
  distribution: string
  /** Word in "1 of 3" between known issues and distributions. */
  of: string
}

const defaultLabels: DatasetTableLabels = {
  dataset: 'Dataset',
  access: 'Access',
  distributions: 'Distributions',
  category: 'Category',
  knownIssues: 'Known issues',
  timeCoverage: 'Time coverage',
  lifecycle: 'Lifecycle',
  updated: 'Updated',
  none: 'None',
  preview: 'Preview',
  previewing: 'Previewing',
  bookmark: 'Bookmark',
  actions: 'Actions',
  distribution: 'distribution',
  of: 'of',
}

const props = withDefaults(
  defineProps<{
    /** Datasets to show, one row each. */
    rows: DatasetRow[]
    /** `table` has one column per field; `list` is one row per dataset with its details on a second line. */
    variant?: 'table' | 'list'
    /** `id` of the row whose preview is open; its preview button reads "previewing" and is marked pressed. */
    previewingId?: string
    /** Accessible name of the table or list; it is not drawn visibly. */
    caption: string
    /** Overrides for the column headings and button texts; keys left out keep their English defaults, so apps pass a full translation. */
    labels?: Partial<DatasetTableLabels>
  }>(),
  { variant: 'table' },
)

const emit = defineEmits<{
  /** Fires when a row's preview button is clicked; payload is the row `id`. The host sets `previewingId`. */
  preview: [id: string]
  /** Fires when a row's bookmark button is clicked; payload is the row `id`. The host flips the row's `bookmarked`. */
  'toggle-bookmark': [id: string]
}>()

defineSlots<{
  /** Extra inline content after the metadata line of a row, such as a badge or a link; only rendered in the `list` variant. */
  extra?: (props: {
    /** The dataset the row shows. */
    row: DatasetRow
  }) => unknown
}>()

const text = computed(() => ({ ...defaultLabels, ...props.labels }))

// Cards keep the title, one meta line (access, category, known issues and lifecycle only when the
// row has them, then the update time) and the distributions as the single labelled field.
const columns = computed<DataTableColumn[]>(() => [
  { key: 'title', label: text.value.dataset, class: 'w-[15%]', mobile: 'title' },
  { key: 'access', label: text.value.access, class: 'w-[8%]', mobile: 'meta' },
  { key: 'formats', label: text.value.distributions, class: 'w-[14%]', mobile: 'field' },
  { key: 'category', label: text.value.category, class: 'w-[11%]', mobile: 'meta' },
  { key: 'knownIssues', label: text.value.knownIssues, class: 'w-[8%]', mobile: 'meta' },
  { key: 'timeCoverage', label: text.value.timeCoverage, class: 'w-[10%]', mobile: 'hidden' },
  { key: 'lifecycle', label: text.value.lifecycle, class: 'w-[11%]', mobile: 'meta' },
  { key: 'updated', label: text.value.updated, mobile: 'meta' },
])

const tableRows = computed(() => props.rows as unknown as Record<string, unknown>[])

function asRow(row: Record<string, unknown>) {
  return row as unknown as DatasetRow
}

const rowActionClasses = ['rounded-inner', focusRing]
</script>

<template>
  <DataTable
    v-if="variant === 'table'"
    :columns="columns"
    :rows="tableRows"
    row-key="id"
    :caption="caption"
    :actions-label="text.actions"
    actions-class="w-[118px]"
    dense
    min-width="min-w-[960px]"
  >
    <template #cell-title="{ row }">
      <SmartLink
        :href="asRow(row).href"
        :class="['font-bold hover:underline', rowActionClasses]"
      >
        {{ asRow(row).title }}
      </SmartLink>
    </template>
    <template #cell-access="{ row }">
      {{ asRow(row).access.label }}
    </template>
    <template #cell-formats="{ row }">
      {{ asRow(row).distributionCount }} · {{ asRow(row).formats.join(', ') }}
    </template>
    <template #cell-category="{ row, placement }">
      <template v-if="placement === 'meta'">
        {{ asRow(row).category }}
      </template>
      <span
        v-else
        class="inline-flex items-center gap-2"
      >
        <component
          :is="asRow(row).categoryIcon"
          v-if="asRow(row).categoryIcon"
          class="size-4 shrink-0"
          aria-hidden="true"
        />
        {{ asRow(row).category }}
      </span>
    </template>
    <template #cell-knownIssues="{ row, placement }">
      <template v-if="placement === 'meta'">
        {{ asRow(row).knownIssues }} {{ text.of }} {{ asRow(row).distributionCount }} · {{ text.knownIssues.toLowerCase() }}
      </template>
      <span
        v-else-if="asRow(row).knownIssues"
        class="inline-flex items-center gap-1.5 whitespace-nowrap"
      >
        <span
          class="size-2 shrink-0 rounded-full bg-warning-dot"
          aria-hidden="true"
        />
        {{ asRow(row).knownIssues }} {{ text.of }} {{ asRow(row).distributionCount }}
      </span>
      <template v-else>
        {{ text.none }}
      </template>
    </template>
    <template #cell-timeCoverage="{ row }">
      <span class="whitespace-nowrap">{{ asRow(row).timeCoverage }}</span>
    </template>
    <template #cell-lifecycle="{ row }">
      <Tag
        v-if="asRow(row).lifecycle?.tone"
        :tone="asRow(row).lifecycle!.tone"
      >
        {{ asRow(row).lifecycle!.label }}
      </Tag>
      <template v-else>
        {{ asRow(row).lifecycle?.label }}
      </template>
    </template>
    <template #cell-updated="{ row, placement }">
      <span :class="placement === 'cell' ? 'text-ink-muted' : ''">{{ asRow(row).updated }}</span>
    </template>
    <template #actions="{ row }">
      <span class="inline-flex items-center justify-end gap-1.5">
        <Button
          size="xs"
          :aria-pressed="previewingId === asRow(row).id"
          @click="emit('preview', asRow(row).id)"
        >
          {{ previewingId === asRow(row).id ? text.previewing : text.preview }}
        </Button>
        <IconButton
          :label="text.bookmark"
          :pressed="asRow(row).bookmarked ?? false"
          @click="emit('toggle-bookmark', asRow(row).id)"
        >
          <Bookmark
            class="size-5"
            :fill="asRow(row).bookmarked ? 'currentColor' : 'none'"
            aria-hidden="true"
          />
        </IconButton>
      </span>
    </template>
  </DataTable>

  <div
    v-else
    class="overflow-hidden rounded-control border border-line bg-surface"
  >
    <div
      class="hidden grid-cols-[28px_minmax(0,1fr)_110px_110px_150px] items-center gap-x-4 bg-surface-muted px-4 py-2.5 text-body-sm font-bold md:grid"
      aria-hidden="true"
    >
      <span />
      <span>{{ text.dataset }}</span>
      <span>{{ text.knownIssues }}</span>
      <span>{{ text.updated }}</span>
      <span />
    </div>
    <ul :aria-label="caption">
      <li
        v-for="row in rows"
        :key="row.id"
        :class="[
          'grid grid-cols-[28px_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 border-t border-line px-4 py-3.5 first:border-t-0 md:grid-cols-[28px_minmax(0,1fr)_110px_110px_150px] md:items-center md:gap-x-4',
          previewingId === row.id ? 'border-l-2 border-l-ink bg-surface-sunken pl-3.5' : '',
        ]"
      >
        <component
          :is="row.categoryIcon"
          v-if="row.categoryIcon"
          class="mt-1 size-6 shrink-0 md:mt-0"
          aria-hidden="true"
        />
        <span
          v-else
          aria-hidden="true"
        />
        <div class="min-w-0">
          <p class="text-body-lg md:truncate">
            <SmartLink
              :href="row.href"
              :class="['font-bold hover:underline', rowActionClasses]"
            >
              {{ row.title }}
            </SmartLink>
            <span
              v-if="row.description"
              class="ml-2 text-ink-muted"
            >{{ row.description }}</span>
          </p>
          <p class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-body-sm">
            <Tag :tone="row.access.tone">
              {{ row.access.label }}
            </Tag>
            <Tag
              v-if="row.lifecycle?.tone"
              :tone="row.lifecycle.tone"
            >
              {{ row.lifecycle.label }}
            </Tag>
            <strong>{{ row.distributionCount }} {{ row.distributionCount === 1 ? text.distribution : text.distributions.toLowerCase() }}</strong>
            <Tag
              v-for="format in row.formats"
              :key="format"
              tone="muted"
            >
              {{ format }}
            </Tag>
            <span class="text-ink-muted">{{ row.category }}<template v-if="row.timeCoverage"> · {{ row.timeCoverage }}</template></span>
            <slot
              name="extra"
              :row="row"
            />
          </p>
          <p class="mt-1.5 flex flex-wrap gap-x-4 text-body-sm text-ink-muted md:hidden">
            <span v-if="row.knownIssues">{{ row.knownIssues }} {{ text.of }} {{ row.distributionCount }} · {{ text.knownIssues.toLowerCase() }}</span>
            <span v-if="row.updated">{{ row.updated }}</span>
          </p>
        </div>
        <p class="hidden text-body md:block">
          <span
            v-if="row.knownIssues"
            class="inline-flex items-center gap-1.5"
          >
            <span
              class="size-2 shrink-0 rounded-full bg-warning-dot"
              aria-hidden="true"
            />
            {{ row.knownIssues }} {{ text.of }} {{ row.distributionCount }}
          </span>
          <template v-else>
            {{ text.none }}
          </template>
        </p>
        <p class="hidden text-body text-ink-muted md:block">
          {{ row.updated }}
        </p>
        <div class="flex items-center justify-end gap-1.5">
          <Button
            size="xs"
            :aria-pressed="previewingId === row.id"
            @click="emit('preview', row.id)"
          >
            {{ previewingId === row.id ? text.previewing : text.preview }}
          </Button>
          <IconButton
            :label="text.bookmark"
            :pressed="row.bookmarked ?? false"
            @click="emit('toggle-bookmark', row.id)"
          >
            <Bookmark
              class="size-5"
              :fill="row.bookmarked ? 'currentColor' : 'none'"
              aria-hidden="true"
            />
          </IconButton>
        </div>
      </li>
    </ul>
  </div>
</template>
