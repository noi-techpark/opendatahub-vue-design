<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChevronDown, ChevronRight } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { focusRing, wrapAnywhere } from '../../../utils/classes'
import Button from '../../../components/actions/Button/Button.vue'
import TypeBadge from '../TypeBadge/TypeBadge.vue'

export interface SchemaField {
  /** Dotted path, unique in the schema. */
  id: string
  /** Field name as written in the data, drawn in monospace; indented by its depth in the tree. */
  name: string
  /** Short explanation drawn under the name. */
  description?: string
  /** Data type shown in the type badge, e.g. `string` or `number`. */
  type: string
  /** Storage type shown under the type, e.g. `float64`. */
  subtype?: string
  /** `object` and `array` fields are group rows that fold their children. */
  group?: 'object' | 'array'
  /** `id` of the group row this field belongs to. */
  parent?: string
  /** Share of null values, 0–100; the completeness bar and percentage show the rest, and the cell is empty when undefined. */
  nullPercent?: number
  /** Distinct-value count, right-aligned; pass a pre-formatted string for large numbers. */
  distinct?: number | string
  /** Strikes the name through, and hides the row unless `showDeprecated` is set. */
  deprecated?: boolean
}

const props = withDefaults(
  defineProps<{
    /** Flat list of fields; nesting comes from each field's `parent`. */
    fields: SchemaField[]
    /** Deprecated fields are hidden unless this is set. */
    showDeprecated?: boolean
    /** Accessible name of the table region and its caption; pass a translation. */
    caption?: string
    /** Shows the Inspect column and its checkboxes; turn it off where there is no inspector to send fields to. */
    inspectable?: boolean
    /** How many rows show before the rest is folded behind a button, for schemas of hundreds of fields; every row shows when it is not set. Rows hidden by folded groups or deprecation do not count. */
    limit?: number
    /** Text of the button that shows every row, from their number; pass a function in the page's language. */
    showAllLabel?: (total: number) => string
    /** Text of the button that folds the rows beyond `limit` away again; pass a translation. */
    showFewerLabel?: string
    /** Column headings and the null suffix and inspect checkbox name; pass translations. */
    labels?: { field: string; type: string; completeness: string; distinct: string; inspect: string; null: string }
  }>(),
  {
    caption: 'Fields of the distribution',
    inspectable: true,
    limit: undefined,
    showAllLabel: (total: number) => `Show all ${total} fields`,
    showFewerLabel: 'Show fewer fields',
    labels: () => ({
      field: 'Field',
      type: 'Type',
      completeness: 'Completeness',
      distinct: 'Distinct',
      inspect: 'Inspect',
      null: 'null',
    }),
  },
)

defineSlots<{
  /** Next to the Field column heading, such as a help button that explains the notation of the names; keep it small. */
  'field-help'?: () => unknown
}>()

/** Fields sent to the Field Inspector. */
const inspected = defineModel<string[]>('inspected', { default: () => [] })
const folded = ref<Set<string>>(new Set())

const byId = computed(() => new Map(props.fields.map((f) => [f.id, f])))

function depth(field: SchemaField): number {
  let level = 0
  let parent = field.parent ? byId.value.get(field.parent) : undefined
  while (parent) {
    level += 1
    parent = parent.parent ? byId.value.get(parent.parent) : undefined
  }
  return level
}

function hidden(field: SchemaField): boolean {
  if (field.deprecated && !props.showDeprecated) return true
  let parent = field.parent ? byId.value.get(field.parent) : undefined
  while (parent) {
    if (folded.value.has(parent.id)) return true
    parent = parent.parent ? byId.value.get(parent.parent) : undefined
  }
  return false
}

const open = computed(() => props.fields.filter((f) => !hidden(f)))
const expanded = ref(false)
// A new list of fields starts folded again, so a search does not leave a long result open.
watch(() => props.fields, () => (expanded.value = false))
const folding = computed(() => props.limit !== undefined && open.value.length > props.limit)
const visible = computed(() => (folding.value && !expanded.value ? open.value.slice(0, props.limit) : open.value))
const completeness = (nullPercent: number) => Math.round((100 - nullPercent) * 10) / 10

function toggleFold(id: string) {
  const next = new Set(folded.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  folded.value = next
}

function setInspected(id: string, on: boolean) {
  inspected.value = on ? [...inspected.value, id] : inspected.value.filter((item) => item !== id)
}
</script>

<template>
  <div class="overflow-hidden rounded-control border border-line bg-surface">
    <div
      class="overflow-x-auto overflow-y-hidden"
      role="region"
      tabindex="0"
      :aria-label="caption"
    >
      <table :class="['w-full min-w-[760px] table-fixed border-collapse text-left', wrapAnywhere]">
        <caption class="sr-only">
          {{ caption }}
        </caption>
        <thead class="bg-surface-muted text-body-sm">
          <tr>
            <th
              scope="col"
              class="w-[34%] px-4 py-3 font-bold"
            >
              {{ labels.field }}
              <slot name="field-help" />
            </th>
            <th
              scope="col"
              class="w-[14%] px-4 py-3 font-bold"
            >
              {{ labels.type }}
            </th>
            <th
              scope="col"
              class="px-4 py-3 font-bold"
            >
              {{ labels.completeness }}
            </th>
            <th
              scope="col"
              class="w-[10%] px-4 py-3 text-right font-bold"
            >
              {{ labels.distinct }}
            </th>
            <th
              v-if="inspectable"
              scope="col"
              class="w-[11%] px-4 py-3 text-center font-bold"
            >
              {{ labels.inspect }}
            </th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="field in visible"
            :key="field.id"
          >
            <tr
              v-if="field.group"
              class="border-t border-line bg-surface-sunken"
            >
              <td
                :colspan="inspectable ? 5 : 4"
                class="py-2.5 pr-4"
                :style="{ paddingLeft: `${16 + depth(field) * 20}px` }"
              >
                <button
                  type="button"
                  :aria-expanded="!folded.has(field.id)"
                  :aria-label="field.name"
                  :class="['-ml-1 mr-1 inline-flex size-5 items-center justify-center rounded-inner align-middle', focusRing]"
                  @click="toggleFold(field.id)"
                >
                  <ChevronRight
                    v-if="folded.has(field.id)"
                    class="size-3.5"
                    aria-hidden="true"
                  />
                  <ChevronDown
                    v-else
                    class="size-3.5"
                    aria-hidden="true"
                  />
                </button>
                <span class="font-mono text-body-sm font-bold">{{ field.name }}</span>
                <span
                  :class="[
                    'ml-2 rounded-inner px-1.5 py-px align-middle text-caption font-bold text-primary-on',
                    field.group === 'array' ? 'bg-danger' : 'bg-ink',
                  ]"
                >{{ field.group }}</span>
                <span
                  v-if="field.description"
                  class="mt-0.5 block pl-5 text-caption text-ink-muted"
                >{{ field.description }}</span>
              </td>
            </tr>
            <tr
              v-else
              class="border-t border-line"
            >
              <td
                class="py-2.5 pr-4"
                :style="{ paddingLeft: `${16 + depth(field) * 20}px` }"
              >
                <span :class="['font-mono text-body-sm', field.deprecated ? 'line-through' : '']">{{ field.name }}</span>
                <span
                  v-if="field.description"
                  class="mt-0.5 block text-caption text-ink-muted"
                >{{ field.description }}</span>
              </td>
              <td class="px-4 py-2.5">
                <TypeBadge :type="field.type" />
                <span
                  v-if="field.subtype"
                  class="mt-0.5 block text-caption text-ink-muted"
                >{{ field.subtype }}</span>
              </td>
              <td class="px-4 py-2.5">
                <template v-if="field.nullPercent !== undefined">
                  <div class="flex items-center gap-3">
                    <span
                      class="h-0.5 flex-1 bg-line"
                      aria-hidden="true"
                    >
                      <span
                        class="block h-full bg-accent"
                        :style="{ width: `${completeness(field.nullPercent)}%` }"
                      />
                    </span>
                    <span class="w-10 text-right text-caption">{{ completeness(field.nullPercent) }}%</span>
                  </div>
                  <span class="mt-0.5 block text-caption text-ink-muted">{{ field.nullPercent }}% {{ labels.null }}</span>
                </template>
              </td>
              <td class="px-4 py-2.5 text-right font-mono text-body-sm">
                {{ field.distinct }}
              </td>
              <td
                v-if="inspectable"
                class="px-4 py-2.5 text-center"
              >
                <input
                  type="checkbox"
                  class="size-4 cursor-pointer accent-ink"
                  :checked="inspected.includes(field.id)"
                  :aria-label="`${labels.inspect} ${field.id}`"
                  @change="(event) => setInspected(field.id, (event.target as HTMLInputElement).checked)"
                >
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <div
      v-if="folding"
      class="border-t border-line p-3"
    >
      <Button
        size="sm"
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >
        {{ expanded ? showFewerLabel : showAllLabel(open.length) }}
      </Button>
    </div>
  </div>
</template>
