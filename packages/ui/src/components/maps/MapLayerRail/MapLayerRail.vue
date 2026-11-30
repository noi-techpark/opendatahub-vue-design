<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed, useId } from 'vue'
import { focusRing } from '../../../utils/classes'
import type { MapLayerMarker } from '../../../utils/maps/contract'
import { mapSymbolPaths } from '../../../utils/maps/symbols'
import SmartLink from '../../actions/SmartLink/SmartLink.vue'
import Checkbox from '../../forms/Checkbox/Checkbox.vue'

export interface MapLayer {
  /** Leave it out, or set `layer`, for a layer the reader can turn on and off. */
  kind?: 'layer'
  /** Stable identifier; the value of `selected`. */
  id: string
  /** Name of the layer, the checkbox's label. */
  label: string
  /** Secondary line under the name, such as the kind of data. */
  description?: string
  /** Name of the colour token the layer is drawn with, such as `map-kind-1`; the swatch shows it so the rail is the map's key. */
  color: string
  /** One or two characters in the swatch, the same as the map draws in the layer's pins: a second cue where colours repeat. */
  initial?: string
  /** The marker the map draws in this layer's pins; pass the layer's own, so the swatch shows the same symbol. A symbol replaces `initial`. */
  marker?: MapLayerMarker
}

/** A row that lists something the map cannot draw: it has no switch and takes no part in `selected`. */
export interface MapLayerListing {
  kind: 'listed'
  /** Stable identifier, the row's key; it never appears in `selected`. */
  id: string
  /** Name of the entry, such as a distribution's title. */
  label: string
  /** Identifier line under the name, such as a distribution id, in monospace. */
  meta?: string
  /** Muted explanation of why the entry is not a layer, such as "Not on the map"; pass a translation. */
  note: string
  /** Destination of the entry's page; an internal path goes through the app's link component. The row has no link without it. */
  href?: string
  /** Text of the link, such as "Open page"; pass a translation whenever `href` is set. Its name also takes in `label`, so links of different rows differ. */
  linkLabel?: string
}

export type MapLayerEntry = MapLayer | MapLayerListing

const props = defineProps<{
  /** Entries in display order: layers with a switch, and listed rows (`kind: 'listed'`) without one, so the rail can name everything of a dataset, including what the map cannot draw. */
  layers: MapLayerEntry[]
  /** Heading of the rail, which names the group of checkboxes. */
  title: string
  /** Line under the heading that counts the entries, such as "11 distributions · 1 on the map"; the group is described by it. Pass a translation, with the numbers placed. */
  summary?: string
  /** Text of the button that turns every layer on; the buttons are left out when this and `clearLabel` are not set, or when no entry is a layer. */
  allLabel?: string
  /** Text of the button that turns every layer off. */
  clearLabel?: string
}>()

/** Ids of the layers that are on; two-way bound with `v-model`. */
const selected = defineModel<string[]>('selected', { required: true })

defineSlots<{
  /** The map the rail controls; it takes the space beside the rail, below it on a narrow screen. */
  default?: () => unknown
}>()

const summaryId = useId()
const rowId = useId()

const switchable = computed(() => props.layers.filter((entry): entry is MapLayer => entry.kind !== 'listed'))
const allOn = computed(() => switchable.value.every((layer) => selected.value.includes(layer.id)))
const noneOn = computed(() => selected.value.length === 0)

function toggle(id: string, on: boolean) {
  selected.value = on ? switchable.value.filter((layer) => layer.id === id || selected.value.includes(layer.id)).map((layer) => layer.id) : selected.value.filter((entry) => entry !== id)
}

// aria-disabled, not disabled: pressing the button that turns the last layer on or off must not drop the focus.
const buttonClass = ['text-body-sm underline underline-offset-2 hover:text-ink-muted aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:no-underline aria-disabled:hover:text-ink', focusRing]

function setAll(on: boolean) {
  if (on ? allOn.value : noneOn.value) return
  selected.value = on ? switchable.value.map((layer) => layer.id) : []
}
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
    <fieldset
      class="min-w-0 self-start rounded-control border border-line bg-surface p-4"
      :aria-describedby="summary ? summaryId : undefined"
    >
      <legend class="px-1 text-body-lg font-bold">
        {{ title }}
      </legend>
      <p
        v-if="summary"
        :id="summaryId"
        class="mb-3 text-body-sm text-ink-muted"
      >
        {{ summary }}
      </p>
      <ul class="flex max-h-60 flex-col gap-1.5 overflow-y-auto lg:max-h-none">
        <li
          v-for="(entry, index) in layers"
          :key="entry.id"
        >
          <div
            v-if="entry.kind === 'listed'"
            class="flex flex-col gap-0.5 text-body"
          >
            <span :id="`${rowId}-${index}`">{{ entry.label }}</span>
            <span
              v-if="entry.meta"
              class="break-all font-mono text-caption text-ink-muted"
            >{{ entry.meta }}</span>
            <span class="text-body-sm text-ink-muted">{{ entry.note }}</span>
            <SmartLink
              v-if="entry.href"
              :id="`${rowId}-${index}-link`"
              :href="entry.href"
              :aria-labelledby="`${rowId}-${index}-link ${rowId}-${index}`"
              :class="['self-start text-body-sm underline underline-offset-2 hover:text-ink-muted', focusRing]"
            >
              {{ entry.linkLabel }}
            </SmartLink>
          </div>
          <Checkbox
            v-else
            :model-value="selected.includes(entry.id)"
            :label="entry.label"
            :description="entry.description"
            :emphasize-checked="false"
            @update:model-value="toggle(entry.id, $event)"
          >
            <template #icon>
              <span
                class="flex size-4 items-center justify-center rounded-full border border-ink text-[9px] font-bold leading-none text-map-letter"
                :style="{ background: `rgb(var(--color-${entry.color}))` }"
              >
                <svg
                  v-if="entry.marker?.symbol"
                  class="size-3 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    :d="mapSymbolPaths[entry.marker.symbol]"
                    fill-rule="evenodd"
                  />
                </svg>
                <template v-else>{{ entry.initial }}</template>
              </span>
            </template>
          </Checkbox>
        </li>
      </ul>
      <div
        v-if="(allLabel || clearLabel) && switchable.length"
        class="mt-3 flex gap-4 border-t border-line pt-3"
      >
        <button
          v-if="allLabel"
          type="button"
          :aria-disabled="allOn"
          :class="buttonClass"
          @click="setAll(true)"
        >
          {{ allLabel }}
        </button>
        <button
          v-if="clearLabel"
          type="button"
          :aria-disabled="noneOn"
          :class="buttonClass"
          @click="setAll(false)"
        >
          {{ clearLabel }}
        </button>
      </div>
    </fieldset>
    <div class="min-w-0">
      <slot />
    </div>
  </div>
</template>
