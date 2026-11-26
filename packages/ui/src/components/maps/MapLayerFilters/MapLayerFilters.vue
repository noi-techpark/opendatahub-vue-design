<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'
import { computed, onBeforeUnmount, reactive, ref, useId, watch, watchEffect } from 'vue'
import { focusRing } from '../../../utils/classes'
import { leafLayers } from '../../../utils/maps/contract'
import type { MapLayerSpec } from '../../../utils/maps/contract'
import { fetchLayerFilters, filtersUrl, keyFiltersUrls, keysFiltersUrl, layerFilterProblem, mergeLayerFilters, normalizeLayerFilter, restrictLayerFilter } from '../../../utils/maps/layerFilters'
import type { LayerFilter, LayerFilterSpec } from '../../../utils/maps/layerFilters'
import Checkbox from '../../forms/Checkbox/Checkbox.vue'
import SegmentedControl from '../../forms/SegmentedControl/SegmentedControl.vue'
import TextInput from '../../forms/TextInput/TextInput.vue'

export interface MapLayerFiltersLabels {
  /** Heading of the panel and text of the button that opens and closes it. */
  title: string
  /** Added to the heading while filters are set; `{count}` is the number of attributes filtered. */
  active: string
  /** Segment of a yes/no attribute that keeps every feature. */
  all: string
  /** Segment that keeps the features where the attribute is true. */
  yes: string
  /** Segment that keeps the features where the attribute is false. */
  no: string
  /** Accessible name and placeholder of an attribute's search field; `{name}` is replaced. */
  search: string
  /** Shown when the search matches no value. */
  noMatches: string
  /** Under an attribute that not every layer has; `{layers}` is the list of those that have it. */
  onlyFor: string
  /** Under a list the server cut short; `{count}` is the number of features with values not listed. */
  other: string
  /** Text of the button that clears every filter. */
  clear: string
  /** Shown while the filters load. */
  loading: string
  /** Shown when the filters of a layer could not be loaded; its tiles are shown unfiltered. */
  failed: string
  /** Badge on the panel's button while filters could not be loaded. */
  failedBadge: string
  /** Text of the button that loads the filters that failed again. */
  retry: string
  /** Shown when no more values can be chosen, because the filter would grow past what a tile URL takes. */
  tooMany: string
}

const props = withDefaults(
  defineProps<{
    /** The map's layers; the component reads the filters of the `tiles` sources of those that are on and ignores the others. */
    layers: readonly MapLayerSpec[]
    /** Ids of the layers that are on, as `MapView`'s `visible`; absent, every layer is on. A merged layer counts only the children that are on. */
    visible?: readonly string[]
    /** Names to show for attributes, by attribute name; an attribute without one shows its own name. */
    names?: Record<string, string>
    /** The panel's own strings, over the English defaults; `{…}` placeholders are filled in. */
    labels?: Partial<MapLayerFiltersLabels>
    /** Locale of the counts, as `Intl.NumberFormat` takes it; absent, the browser's. */
    locale?: string
    /** Starts with the panel open. */
    open?: boolean
    /** Search field from this many values of an attribute. */
    searchFrom?: number
  }>(),
  { visible: undefined, names: () => ({}), labels: () => ({}), locale: undefined, open: false, searchFrom: 8 },
)

/** The values chosen per attribute, over every layer: what the URL holds (`layerFilter` of the url-state). Names no layer on declares are kept, for when it is on again. */
const model = defineModel<LayerFilter>({ default: () => ({}) })

const emit = defineEmits<{
  /**
   * The filter each layer takes, by layer id (the chosen values it declares), and the ids of the layers whose
   * filters are not known yet while something is chosen. Hold a pending layer back rather than draw it
   * unfiltered; a layer whose filters failed to load gets `{}`. Emitted on every change.
   */
  apply: [filters: Record<string, LayerFilter>, pending: string[]]
}>()

const text = computed<MapLayerFiltersLabels>(() => ({
  title: 'Filters',
  active: '{count} set',
  all: 'All',
  yes: 'Yes',
  no: 'No',
  search: 'Search {name}',
  noMatches: 'No value matches.',
  onlyFor: 'Only {layers}',
  other: '{count} more with other values',
  clear: 'Clear filters',
  loading: 'Loading filters',
  failed: 'Some filters could not be loaded; those layers are shown unfiltered.',
  failedBadge: 'Error',
  retry: 'Try again',
  tooMany: 'No more values can be chosen.',
  ...props.labels,
}))
const numbers = computed(() => new Intl.NumberFormat(props.locale))
const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key]
    return value === undefined ? match : typeof value === 'number' ? numbers.value.format(value) : value
  })

/** Keys of a merged layer read one by one for the "Only …" note; past this many the note is left out. */
const MAX_NOTED_KEYS = 12

type Load = { status: 'loading' } | { status: 'ready'; filters: LayerFilterSpec[] } | { status: 'failed' }

/** What one filters URL answered; kept for the component's life, so a layer switched off and on again is not read twice. */
const loads = reactive(new Map<string, Load>())
const controller = new AbortController()
onBeforeUnmount(() => controller.abort())

/** `missing` is what a 404 means: a key of a merged layer that is not there declares nothing. */
function load(url: string, missing: 'failed' | 'empty' = 'failed') {
  if (loads.has(url)) return
  loads.set(url, { status: 'loading' })
  fetchLayerFilters(url, fetch, controller.signal).then(
    (filters) => loads.set(url, { status: 'ready', filters }),
    (error: { status?: number }) => {
      if (controller.signal.aborted) return
      loads.set(url, missing === 'empty' && error.status === 404 ? { status: 'ready', filters: [] } : { status: 'failed' })
    },
  )
}

interface Target {
  /** A layer, or a key of a merged layer, that may declare a name. */
  title: string
  url: string
}

interface Entry {
  layer: MapLayerSpec
  url: string
  /** The keys of a merged layer that are on, each with its own filters URL; empty for a single layer. */
  keys: Target[]
}

const isOn = (id: string) => !props.visible || props.visible.includes(id)

const entries = computed<Entry[]>(() =>
  leafLayers(props.layers).flatMap((layer): Entry[] => {
    const base = isOn(layer.id) && layer.source?.type === 'tiles' ? filtersUrl(layer.source.url) : undefined
    if (!base) return []
    const all = keyFiltersUrls(base)
    if (!all.length) return [{ layer, url: base, keys: [] }]
    const children = new Map((layer.children ?? []).map((child) => [child.id, child.title]))
    const shown = all.filter(({ key }) => !children.has(key) || isOn(key))
    if (!shown.length) return []
    const url = shown.length === all.length ? base : keysFiltersUrl(base, shown.map(({ key }) => key))
    return [{ layer, url, keys: shown.map(({ key, url: keyUrl }) => ({ title: children.get(key) ?? key, url: keyUrl })) }]
  }),
)

const filtersOf = (url: string) => {
  const found = loads.get(url)
  return found?.status === 'ready' ? found.filters : undefined
}
const noted = (entry: Entry) => entry.keys.length > 0 && entry.keys.length <= MAX_NOTED_KEYS

watch(entries, (list) => list.forEach((entry) => load(entry.url)), { immediate: true })
// Which keys of a merged layer declare a name is read only once the merged layer has filters at all.
watch(
  () => entries.value.filter((entry) => noted(entry) && filtersOf(entry.url)?.length),
  (merged) => merged.forEach((entry) => entry.keys.forEach((key) => load(key.url, 'empty'))),
)

/** The last filters read for each layer: while a merged layer reads a new set of keys (a child switched on or off), it keeps filtering by these instead of being held back. */
const lastKnown = reactive(new Map<string, LayerFilterSpec[]>())
watchEffect(() => {
  for (const entry of entries.value) {
    const filters = filtersOf(entry.url)
    if (filters) lastKnown.set(entry.layer.id, filters)
  }
})
const knownOf = (entry: Entry) => filtersOf(entry.url) ?? lastKnown.get(entry.layer.id)

const attributes = computed(() => mergeLayerFilters(entries.value.map((entry) => knownOf(entry) ?? [])))

const targets = computed(() =>
  entries.value.flatMap((entry): Array<Target & { names: Set<string> | undefined }> => {
    const own = (url: string) => {
      const filters = filtersOf(url)
      return filters ? new Set(filters.map((filter) => filter.name)) : undefined
    }
    return noted(entry) ? entry.keys.map((key) => ({ ...key, names: own(key.url) })) : [{ title: entry.layer.title, url: entry.url, names: own(entry.url) }]
  }),
)

/** The layers (or keys) that declare a name, when that is not all of them and all have been read. */
function onlyFor(name: string): string | undefined {
  const all = targets.value
  if (all.length < 2 || all.some((target) => !target.names)) return undefined
  const having = all.filter((target) => target.names!.has(name))
  return having.length < all.length ? having.map((target) => target.title).join(', ') : undefined
}

const statusOf = (entry: Entry) => loads.get(entry.url)?.status ?? 'loading'
const loading = computed(() => entries.value.some((entry) => statusOf(entry) === 'loading'))
const failed = computed(() => entries.value.some((entry) => statusOf(entry) === 'failed'))

function retry() {
  for (const url of [...loads.keys()]) if (loads.get(url)?.status === 'failed') loads.delete(url)
  entries.value.forEach((entry) => load(entry.url))
  entries.value.filter((entry) => noted(entry) && filtersOf(entry.url)?.length).forEach((entry) => entry.keys.forEach((key) => load(key.url, 'empty')))
}

const applied = computed(() => {
  const chosen = normalizeLayerFilter(model.value)
  const anything = Object.keys(chosen).length > 0
  const filters: Record<string, LayerFilter> = {}
  const pending: string[] = []
  for (const entry of entries.value) {
    const known = knownOf(entry)
    if (!known && statusOf(entry) === 'loading' && anything) pending.push(entry.layer.id)
    else filters[entry.layer.id] = restrictLayerFilter(chosen, known ?? [])
  }
  return { filters, pending }
})
let lastApplied = ''
watch(
  applied,
  ({ filters, pending }) => {
    const key = JSON.stringify([filters, pending])
    if (key === lastApplied) return
    lastApplied = key
    emit('apply', filters, pending)
  },
  { immediate: true },
)

const shownNames = computed(() => new Set(attributes.value.map((attribute) => attribute.name)))
/** Names with a value some layer on takes: `active:yes` on a yes/no attribute, from a link, is not a filter set. */
const activeCount = computed(() => {
  const chosen = normalizeLayerFilter(model.value)
  return new Set(entries.value.flatMap((entry) => Object.keys(restrictLayerFilter(chosen, knownOf(entry) ?? [])))).size
})

function setValues(name: string, values: string[]) {
  const next: LayerFilter = { ...model.value, [name]: values }
  if (!values.length) delete next[name]
  if (layerFilterProblem(next)) return
  model.value = normalizeLayerFilter(next)
}

const boolValue = (name: string) => {
  const values = model.value[name] ?? []
  return values.length === 1 ? values[0] : 'all'
}

function toggle(name: string, value: string, on: boolean) {
  const current = model.value[name] ?? []
  setValues(name, on ? [...current, value] : current.filter((entry) => entry !== value))
}

const queries = reactive<Record<string, string>>({})

interface Row {
  value: string
  count?: string
  checked: boolean
  /** Choosing it would take the filter past its limits. */
  disabled: boolean
}

/** Per enum attribute, the values to list: chosen ones the server did not list first (from a link, or past its 200), then the server's, narrowed by the search. */
const rows = computed(() => {
  const out = new Map<string, Row[]>()
  for (const attribute of attributes.value) {
    if (attribute.type !== 'enum') continue
    const chosen = model.value[attribute.name] ?? []
    const listed = new Set(attribute.values.map((entry) => entry.value))
    const needle = (queries[attribute.name] ?? '').trim().toLowerCase()
    const all = [...chosen.filter((value) => !listed.has(value)).map((value) => ({ value, count: undefined })), ...attribute.values]
    out.set(
      attribute.name,
      all
        .filter((entry) => !needle || entry.value.toLowerCase().includes(needle))
        .map((entry) => {
          const checked = chosen.includes(entry.value)
          return {
            value: entry.value,
            count: entry.count === undefined ? undefined : numbers.value.format(entry.count),
            checked,
            disabled: !checked && layerFilterProblem({ ...model.value, [attribute.name]: [...chosen, entry.value] }) !== undefined,
          }
        }),
    )
  }
  return out
})
const atLimit = computed(() => [...rows.value.values()].some((list) => list.some((row) => row.disabled)))

const status = computed(() => (failed.value ? text.value.failed : atLimit.value ? text.value.tooMany : loading.value && !attributes.value.length ? text.value.loading : ''))

const clear = () => {
  model.value = Object.fromEntries(Object.entries(model.value).filter(([name]) => !shownNames.value.has(name)))
}

const expanded = ref(props.open)
const panelId = useId()
const label = (name: string) => props.names[name] ?? name
const nameId = (name: string) => `${panelId}-${name}`
</script>

<template>
  <section
    v-if="entries.length && (attributes.length || loading || failed)"
    :aria-label="text.title"
    class="w-72 max-w-full self-start rounded-control border border-line bg-surface text-body text-ink"
  >
    <button
      type="button"
      :aria-expanded="expanded"
      :aria-controls="panelId"
      :class="['flex w-full items-center justify-between gap-2 rounded-control px-3 py-2 text-left text-body font-bold hover:bg-surface-muted pointer-coarse:min-h-touch', focusRing]"
      @click="expanded = !expanded"
    >
      <span>
        {{ text.title }}<span
          v-if="activeCount"
          class="font-normal text-ink-muted"
        > · {{ fill(text.active, { count: activeCount }) }}</span>
      </span>
      <span class="flex items-center gap-2">
        <span
          v-if="failed"
          aria-hidden="true"
          class="rounded-inner bg-danger-soft px-1.5 text-caption font-bold text-danger"
        >{{ text.failedBadge }}</span>
        <ChevronDown
          :class="['size-4 shrink-0 transition-transform', expanded ? 'rotate-180' : '']"
          aria-hidden="true"
        />
      </span>
    </button>
    <!-- Outside the collapsible part, so a closed panel still says it failed or is full. -->
    <div class="flex flex-wrap items-baseline gap-x-2 px-3">
      <p
        role="status"
        :class="['text-caption text-ink-muted', status ? 'pb-2' : '']"
      >
        {{ status }}
      </p>
      <button
        v-if="failed"
        type="button"
        :class="['pb-2 text-caption underline underline-offset-2 hover:text-ink-muted', focusRing]"
        @click="retry"
      >
        {{ text.retry }}
      </button>
    </div>
    <div
      v-show="expanded"
      :id="panelId"
      class="max-h-[min(28rem,70vh)] overflow-y-auto border-t border-line px-3 pb-3"
    >
      <div
        v-for="attribute in attributes"
        :key="attribute.name"
        role="group"
        :aria-labelledby="nameId(attribute.name)"
        class="border-b border-line py-3 last:border-b-0"
      >
        <p
          :id="nameId(attribute.name)"
          class="text-body-sm font-bold"
        >
          {{ label(attribute.name) }}
        </p>
        <p
          v-if="onlyFor(attribute.name)"
          class="text-caption text-ink-muted"
        >
          {{ fill(text.onlyFor, { layers: onlyFor(attribute.name)! }) }}
        </p>
        <SegmentedControl
          v-if="attribute.type === 'bool'"
          class="mt-2"
          size="sm"
          block
          :options="[
            { value: 'all', label: text.all },
            { value: 'true', label: text.yes },
            { value: 'false', label: text.no },
          ]"
          :model-value="boolValue(attribute.name)"
          @update:model-value="setValues(attribute.name, !$event || $event === 'all' ? [] : [$event])"
        />
        <template v-else>
          <TextInput
            v-if="attribute.values.length >= searchFrom"
            v-model="queries[attribute.name]"
            class="mt-2"
            type="search"
            :aria-label="fill(text.search, { name: label(attribute.name) })"
            :placeholder="fill(text.search, { name: label(attribute.name) })"
          />
          <ul class="mt-2 flex max-h-48 flex-col gap-1 overflow-y-auto">
            <li
              v-for="row in rows.get(attribute.name)"
              :key="row.value"
            >
              <Checkbox
                :model-value="row.checked"
                :label="row.value"
                :count="row.count"
                :disabled="row.disabled"
                @update:model-value="toggle(attribute.name, row.value, $event)"
              />
            </li>
          </ul>
          <p
            role="status"
            :class="['text-caption text-ink-muted', rows.get(attribute.name)?.length ? '' : 'mt-1']"
          >
            {{ rows.get(attribute.name)?.length ? '' : text.noMatches }}
          </p>
          <p
            v-if="attribute.other"
            class="mt-1 text-caption text-ink-muted"
          >
            {{ fill(text.other, { count: attribute.other }) }}
          </p>
        </template>
      </div>
      <button
        v-if="activeCount"
        type="button"
        :class="['mt-2 text-body-sm underline underline-offset-2 hover:text-ink-muted', focusRing]"
        @click="clear"
      >
        {{ text.clear }}
      </button>
    </div>
  </section>
</template>
