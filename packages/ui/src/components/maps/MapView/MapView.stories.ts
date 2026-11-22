// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { parkingPoints, sampleKinds, sampleShapes, scatteredPoints } from '../../../utils/maps/samplePoints.fake'
import { kindColor } from '../../../utils/maps/pin'
import MapView from './MapView.vue'

const meta = {
  title: 'Components/Maps/MapView',
  component: MapView,
  args: { points: parkingPoints, kinds: sampleKinds },
  parameters: { showcase: { viewports: [1280, 375], height: 520 } },
  decorators: [() => ({ template: '<div class="h-[480px]"><story /></div>' })],
  render: (args) => ({
    components: { MapView },
    setup: () => ({ args, selected: ref<string | undefined>(args.selected) }),
    template: '<MapView v-bind="args" v-model:selected="selected" />',
  }),
} satisfies Meta<typeof MapView>

export default meta
type Story = StoryObj<typeof meta>

/** Twelve places, fewer than the clustering threshold, so every one has its own pin and the view fits them all. Each pin is coloured by the `kind` of its place (here named in `kinds`: a token such as `map-kind-1` to `map-kind-8`, equal in lightness and at least 30 degrees of hue apart, or any CSS colour, plus a label that makes the key at the bottom right unless the `legend` slot is used), and choosing a pin greys out the pins of other kinds. Choose a pin or a list entry to select it. */
export const Default: Story = {}

/** The same places with no `kinds`: the hash of each kind gives the colour, so kinds may come out alike, and a warning in the console says so. */
export const HashColours: Story = {
  args: { kinds: undefined },
}

/** `features` takes lines and areas as GeoJSON geometries beside points. A shape is outlined in its kind's colour, drawn thicker when selected or focused, and listed with the points. Choose the trail or an area on the map, or arrow to it: the listbox walks every pin and shape in view. */
export const Geometries: Story = {
  args: { points: [], features: [...parkingPoints, ...sampleShapes], kinds: sampleKinds },
  render: (args) => ({
    components: { MapView },
    setup: () => ({ args, selected: ref<string | undefined>('zone-bolzano') }),
    template: `<MapView v-bind="args" v-model:selected="selected">
  <template #detail="{ feature }">
    <h3 class="text-ui font-bold">{{ feature.label }}</h3>
    <p class="mt-1 text-body-sm text-ink-muted">{{ 'geometry' in feature ? feature.geometry.type : 'Point' }}</p>
  </template>
</MapView>`,
  }),
}

/** Above the threshold, nearby places merge into numbered clusters. Choosing a cluster opens its places in the detail area, a page of 25 at a time; choosing one of them selects it and the detail offers Back to the list. Zoom in splits the cluster. */
export const Clustered: Story = {
  args: { points: scatteredPoints(120), kinds: sampleKinds },
  render: (args) => ({
    components: { MapView },
    setup: () => ({ args, selected: ref<string | undefined>() }),
    template: `<MapView v-bind="args" v-model:selected="selected">
  <template #detail="{ point }">
    <h3 class="text-ui font-bold">{{ point.label }}</h3>
    <p class="mt-1 text-body-sm text-ink-muted">{{ point.kind }}</p>
  </template>
</MapView>`,
  }),
}

/** Five thousand places on one map. The pins are drawn on the canvas, so panning and zooming stay smooth; the list shows the places in view, capped, and searches all of them. Pass the array as a `shallowRef` so Vue does not track every item. */
export const LargeDataset: Story = {
  args: { points: scatteredPoints(5000), kinds: sampleKinds },
  parameters: { showcase: { viewports: [1280, 375], height: 560 } },
  decorators: [() => ({ template: '<div class="h-[540px]"><story /></div>' })],
}

/** `tiles` shows records the page never holds: geo-api's vector tiles of points of interest, clustered by the server. Choosing a cluster lists the places the server sent with it (small clusters only) and otherwise offers Zoom in. The tiles come from the public geo-api, so this example needs a network connection. */
export const VectorTiles: Story = {
  args: {
    points: [],
    tiles: {
      url: 'https://geo.api.opendatahub.com/api/tiles/odhactivitypoi/{z}/{x}/{y}.pbf',
      layers: ['odhactivitypoi'],
      maxzoom: 14,
      kind: 'poi',
      initial: 'A',
    },
    center: [11.35, 46.5],
    zoom: 9,
  },
  render: (args) => ({
    components: { MapView },
    setup: () => ({ args, selected: ref<string | undefined>() }),
    template: `<MapView v-bind="args" v-model:selected="selected">
  <template #detail="{ feature }">
    <h3 class="text-ui font-bold">{{ feature.label }}</h3>
    <p class="mt-1 text-body-sm text-ink-muted">{{ feature.id }}</p>
  </template>
</MapView>`,
  }),
}

/** Tab once to reach the pins: one tab stop, named by the active place. The arrow keys walk the pins and shapes in view from west to east, Home and End jump to the ends, Enter or Space chooses (a cluster opens its places), Escape clears. The focused pin gets a focus-coloured outline on the map. */
export const Keyboard: Story = {
  args: { points: parkingPoints.slice(0, 5) },
  decorators: [
    () => ({
      template: `<div>
  <p class="mb-2 text-body-sm text-ink-muted">Tab to the map, then use the arrow keys, Enter and Escape.</p>
  <div class="h-[440px]"><story /></div>
</div>`,
    }),
  ],
}

/** The `detail` slot is a card over the map's bottom left on wide maps and a bottom sheet on narrow ones. */
export const WithDetail: Story = {
  render: (args) => ({
    components: { MapView },
    setup: () => ({ args, selected: ref<string | undefined>('bz-centro') }),
    template: `<MapView v-bind="args" v-model:selected="selected">
  <template #detail="{ point }">
    <h3 class="text-ui font-bold">{{ point.label }}</h3>
    <p class="mt-1 text-body-sm text-ink-muted">Bolzano - Bozen · 540 spaces</p>
    <p class="mt-2 text-body">212 free</p>
  </template>
</MapView>`,
  }),
}

/** The `legend` slot sits at the bottom right above the attribution. */
export const WithLegend: Story = {
  render: (args) => ({
    components: { MapView },
    setup: () => ({ args, kindColor, kinds: [['parking', 'Car park'], ['park-and-ride', 'Park and ride'], ['sensors', 'Sensors']] }),
    template: `<MapView v-bind="args">
  <template #legend>
    <ul class="flex flex-col gap-1">
      <li v-for="[kind, name] in kinds" :key="kind" class="flex items-center gap-2">
        <span class="size-3 rounded-full border border-ink" :style="{ background: kindColor(kind) }" aria-hidden="true" />{{ name }}
      </li>
    </ul>
  </template>
</MapView>`,
  }),
}

/** Strings are props: here the German names of the map, the list, the cluster panel and its buttons. */
export const Translated: Story = {
  args: {
    labels: {
      map: 'Karte',
      list: 'Orte',
      cluster: '{count} Orte',
      close: 'Details schliessen',
      search: 'Orte suchen',
      inView: '{shown} von {total} Orten im Ausschnitt',
      zoomIn: 'Hineinzoomen',
      back: 'Zurück zur Liste',
    },
    clusterAbove: 5,
  },
}

/** `selectable` off shows the places as context only: no focus, no clicks, as under a drawing tool. */
export const DisplayOnly: Story = { args: { selectable: false } }
