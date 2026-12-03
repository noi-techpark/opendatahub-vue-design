<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import MapLayerList from '../MapLayerList/MapLayerList.vue'
import type { MapLayerEntry } from '../MapLayerList/MapLayerList.vue'

export type { MapLayer, MapLayerEntry, MapLayerListing } from '../MapLayerList/MapLayerList.vue'

withDefaults(defineProps<{
  /** Entries in display order; see `MapLayerList`. */
  layers: MapLayerEntry[]
  /** Heading of the rail, which names the group of checkboxes. */
  title: string
  /** Line under the heading that counts the entries; see `MapLayerList`. */
  summary?: string
  /** Text of the button that turns every layer on; see `MapLayerList`. */
  allLabel?: string
  /** Text of the button that turns every layer off. */
  clearLabel?: string
  /** Accessible name of the filter field, drawn above `filterAbove` layers; see `MapLayerList`. */
  filterLabel?: string
  /** The number of switchable layers above which the filter field appears. */
  filterAbove?: number
  /** Text shown when the filter matches no layer. */
  noMatchLabel?: string
  /** From `lg` up, ties the rail's height to the map beside it: the rail takes the map's height and its list scrolls inside, so a long list never stretches the page. Without it the rail is as tall as its list. */
  tied?: boolean
}>(), {
  summary: undefined,
  allLabel: undefined,
  clearLabel: undefined,
  filterLabel: undefined,
  filterAbove: 8,
  noMatchLabel: 'No layer matches.',
  tied: false,
})

/** Ids of the layers that are on; two-way bound with `v-model`. */
const selected = defineModel<string[]>('selected', { required: true })

/** The text of the filter field; bind it with `v-model:filter` to keep it in the page's URL, else the list holds it. */
const filter = defineModel<string>('filter', { default: '' })

defineSlots<{
  /** The map the rail controls; it takes the space beside the rail, below it on a narrow screen. */
  default?: () => unknown
}>()
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
    <div :class="tied ? 'relative min-w-0 lg:min-h-0' : 'min-w-0'">
      <MapLayerList
        v-model:selected="selected"
        v-model:filter="filter"
        :layers="layers"
        :title="title"
        :summary="summary"
        :all-label="allLabel"
        :clear-label="clearLabel"
        :filter-label="filterLabel"
        :filter-above="filterAbove"
        :no-match-label="noMatchLabel"
        :class="[
          'self-start rounded-control border border-line bg-surface p-4',
          tied ? 'lg:absolute lg:inset-0 lg:self-auto' : '[&_ul]:max-h-60 lg:[&_ul]:max-h-none',
        ]"
      />
    </div>
    <div class="min-w-0">
      <slot />
    </div>
  </div>
</template>
