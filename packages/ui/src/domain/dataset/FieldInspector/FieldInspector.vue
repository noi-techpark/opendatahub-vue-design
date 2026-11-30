<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'
import { AccordionContent, AccordionHeader, AccordionItem, AccordionRoot, AccordionTrigger } from 'reka-ui'
import { computed } from 'vue'
import { focusRing, wrapAnywhere } from '../../../utils/classes'
import Histogram from '../../../components/data-display/Histogram/Histogram.vue'
import RemovableChip from '../../../components/forms/RemovableChip/RemovableChip.vue'
import Select from '../../../components/forms/Select/Select.vue'
import TypeBadge from '../TypeBadge/TypeBadge.vue'

export interface FieldValue {
  /** Value as it appears in the data; also the row key, so keep it unique within the field. */
  value: string
  /** Pre-formatted number of records holding the value, e.g. "1,204". */
  count: string
  /** Share of all records, 0–100. */
  percent: number
}

export interface InspectedField {
  /** Field name as in the schema; drawn in monospace and used as the key of the `selected` model. */
  id: string
  /** Data type shown in the type badge, e.g. `string` or `number`. */
  type: string
  /** Pre-formatted count of distinct values. */
  distinct: string
  /** Pre-formatted count of null values. */
  nulls: string
  /** Pre-formatted count of records. */
  total: string
  /** Most frequent values of the field with their counts, in the order shown; the table is omitted when empty. */
  values?: FieldValue[]
  /** Numeric fields also get a distribution. */
  histogram?: number[]
  /** Names the distribution: it is the histogram's accessible name and the centred caption under it. */
  histogramCaption?: string
  /** Smallest and largest value, drawn at the left and right end under the histogram. */
  histogramRange?: [string, string]
}

const props = withDefaults(
  defineProps<{
    /** Every inspectable field; the `selected` model picks which of them are shown. */
    fields: InspectedField[]
    /** Ids of the fields whose panel starts expanded; later changes are ignored. */
    defaultOpen?: string[]
    /** Placeholder option of the add-field dropdown; pass a translation. */
    addLabel?: string
    /** Accessible name of the add-field dropdown; pass a translation. */
    addFieldLabel?: string
    /** Texts of the statistics line and value table; pass translations. `showAll` is the text of the button that fires `show-all`. */
    labels?: { distinct: string; null: string; total: string; value: string; count: string; percentage: string; showAll: string }
  }>(),
  {
    addLabel: 'Add field …',
    addFieldLabel: 'Add field',
    labels: () => ({
      distinct: 'Distinct',
      null: 'Null',
      total: 'Total',
      value: 'Value',
      count: 'Count',
      percentage: 'Percentage',
      showAll: 'Show all 100 values',
    }),
  },
)

defineEmits<{
  /** Fires when the show-all button under a field's value table is clicked; payload is the field id, so the host can load the full list. */
  'show-all': [field: string]
}>()

/** Ids of the fields being inspected; the same selection as the schema's Inspect column. */
const selected = defineModel<string[]>('selected', { default: () => [] })

const shown = computed(() => props.fields.filter((f) => selected.value.includes(f.id)))
const addable = computed(() => [
  { value: '', label: props.addLabel },
  ...props.fields.filter((f) => !selected.value.includes(f.id)).map((f) => ({ value: f.id, label: f.id })),
])
const adding = computed({
  get: () => '',
  set: (id: string) => {
    if (id) selected.value = [...selected.value, id]
  },
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center gap-2">
      <RemovableChip
        v-for="field in shown"
        :key="field.id"
        :label="field.id"
        class="font-mono !text-body-sm"
        @remove="selected = selected.filter((id) => id !== field.id)"
      />
      <Select
        v-model="adding"
        :label="addFieldLabel"
        :options="addable"
      />
    </div>
    <AccordionRoot
      type="multiple"
      :default-value="defaultOpen ?? []"
      class="flex flex-col gap-3"
    >
      <AccordionItem
        v-for="field in shown"
        :key="field.id"
        :value="field.id"
        class="group overflow-hidden rounded-control border border-line bg-surface"
      >
        <AccordionHeader as="h3">
          <AccordionTrigger
            :class="['flex min-h-touch w-full items-center gap-3 bg-surface-muted px-4 py-3 text-left', focusRing]"
          >
            <ChevronDown
              class="size-4 shrink-0 -rotate-90 group-data-[state=open]:rotate-0"
              aria-hidden="true"
            />
            <span class="font-mono text-body font-bold">{{ field.id }}</span>
            <TypeBadge
              class="ml-auto"
              :type="field.type"
            />
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionContent class="px-4 py-4">
          <p class="flex flex-wrap gap-x-4 text-caption text-ink-muted">
            <span>{{ labels.distinct }}: <b class="text-ink">{{ field.distinct }}</b></span>
            <span>{{ labels.null }}: <b class="text-ink">{{ field.nulls }}</b></span>
            <span>{{ labels.total }}: <b class="text-ink">{{ field.total }}</b></span>
          </p>
          <div
            v-if="field.histogram"
            class="mt-4"
          >
            <Histogram
              :values="field.histogram"
              size="lg"
              :label="field.histogramCaption"
            />
            <p
              v-if="field.histogramRange"
              class="mt-1 grid grid-cols-3 text-caption text-ink-muted"
            >
              <span>{{ field.histogramRange[0] }}</span>
              <span class="text-center">{{ field.histogramCaption }}</span>
              <span class="text-right">{{ field.histogramRange[1] }}</span>
            </p>
          </div>
          <div
            v-if="field.values?.length"
            class="mt-4 overflow-x-auto overflow-y-hidden"
          >
            <table :class="['w-full min-w-[420px] border-collapse text-left text-body-sm', wrapAnywhere]">
              <thead>
                <tr class="border-b border-line">
                  <th
                    scope="col"
                    class="py-2 pr-4 font-bold"
                  >
                    {{ labels.value }}
                  </th>
                  <th
                    scope="col"
                    class="w-24 py-2 pr-4 text-right font-bold"
                  >
                    {{ labels.count }}
                  </th>
                  <th
                    scope="col"
                    class="w-48 py-2 font-bold"
                  >
                    {{ labels.percentage }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in field.values"
                  :key="row.value"
                  class="border-b border-line last:border-b-0"
                >
                  <td class="py-2 pr-4 font-mono">
                    {{ row.value }}
                  </td>
                  <td class="py-2 pr-4 text-right font-mono">
                    {{ row.count }}
                  </td>
                  <td class="py-2">
                    <div class="flex items-center gap-3">
                      <span
                        class="h-0.5 flex-1 bg-line"
                        aria-hidden="true"
                      >
                        <span
                          class="block h-full bg-accent"
                          :style="{ width: `${Math.min(100, row.percent * 2.5)}%` }"
                        />
                      </span>
                      <span class="w-12 text-right text-caption">{{ row.percent }}%</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            <button
              type="button"
              :class="['mt-3 text-body-sm font-bold underline underline-offset-2 hover:text-ink-muted', focusRing]"
              @click="$emit('show-all', field.id)"
            >
              {{ labels.showAll }}
            </button>
          </div>
        </AccordionContent>
      </AccordionItem>
    </AccordionRoot>
  </div>
</template>
