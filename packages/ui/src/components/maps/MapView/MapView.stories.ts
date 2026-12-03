// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import * as maplibre from 'maplibre-gl'
import { onBeforeUnmount, ref } from 'vue'
import type { MapErrorEvent, MapFeatureInput, MapLayerSpec } from '../../../utils/maps/contract'
import { groupByProperty } from '../../../utils/maps/grouping'
import { parkingPoints, sampleKinds, sampleShapes, scatteredPoints } from '../../../utils/maps/samplePoints.fake'
import { registerStubTiles } from '../../../utils/maps/stubTiles.fake'
import { labFeatures, labLayers } from '../MapLab/lab-data'
import { kindColor } from '../../../utils/maps/pin'
import MapView from './MapView.vue'

registerStubTiles(maplibre)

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

/** Above the threshold, nearby places merge into numbered clusters. A click on a cluster zooms to where it splits, and a button "Show N places" appears for a few seconds to open its places in the detail area, 25 at a time (Shift-click and Shift+Enter open them at once); choosing one of them selects it and the detail offers Back to the list. */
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

/** Tab once to reach the pins: one tab stop, named by the active place. The arrow keys walk the pins and shapes in view from west to east, Home and End jump to the ends, Enter or Space chooses (a cluster zooms, Shift+Enter opens its places), Escape clears. The focused pin gets a focus-coloured outline on the map. */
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

/** `showLegend` false leaves the key out, for a page whose own list of layers, such as `MapLayerRail`, is the key. */
export const WithoutLegend: Story = {
  args: { showLegend: false },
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

/** The seeded places of the map lab as layers: one layer per kind, every place a point. */
function labSpecs(count: number): MapLayerSpec[] {
  const all = labFeatures(count)
  return labLayers.slice(0, count).map((layer) => ({
    id: layer.id,
    title: layer.label,
    initial: layer.letter,
    color: layer.token,
    meta: { distributionId: `${layer.id}.main` },
    source: {
      type: 'features',
      features: all
        .filter((feature) => feature.properties.layer === layer.id)
        .map((feature): MapFeatureInput => ({ id: feature.properties.id, title: `${layer.label} ${feature.properties.id}`, geometry: feature.geometry, properties: { id: feature.properties.id, layer: layer.label } })),
    },
  }))
}

const withDetails = (args: { selected?: string }) => ({
  components: { MapView },
  setup: () => ({ args, selected: ref<string | undefined>(args.selected) }),
  template: '<MapView v-bind="args" v-model:selected="selected" />',
})

/** Layers in: three layers (accommodation, parking, bike sharing) over South Tyrol, no `center` and no `zoom`, so the map starts on the world and `fit` takes it to the data. Where the three share a cluster the banded pin cuts its head into one band per layer with its letter and count, the total stays in the white part below, and the cluster radius is derived from the pin's height. Choosing a pin opens the default details (title, kind, scalar properties); `select` carries the layer with its `meta`. */
export const Layers: Story = {
  args: { points: [], layers: labSpecs(3), fit: true },
  render: withDetails,
}

/** Five layers: the pin grows only in height, upward, from three layers (81.5, 94.5, then 107.5 px for four bands and a grey "+N"). `clustering.maxBands` sets how many layers get a band; the radius follows the tallest pin. */
export const FiveLayers: Story = {
  args: { points: [], layers: labSpecs(5), fit: true },
  render: withDetails,
}

/** One route, its stops along it and a few stations, as three layers of one transit feed. */
function transitSpecs(): MapLayerSpec[] {
  const route: [number, number][] = [[11.31, 46.46], [11.335, 46.482], [11.355, 46.498], [11.385, 46.512], [11.42, 46.525], [11.46, 46.53]]
  const along = (count: number, offset: number): MapFeatureInput[] =>
    Array.from({ length: count }, (_, i) => {
      const at = (i / (count - 1)) * (route.length - 1)
      const [a, b] = [route[Math.floor(at)]!, route[Math.min(route.length - 1, Math.floor(at) + 1)]!]
      const t = at - Math.floor(at)
      return { id: `stop-${offset}-${i}`, title: `Stop ${i + 1}`, geometry: { type: 'Point', coordinates: [a[0] + (b[0] - a[0]) * t + (i % 3) * 0.002 * offset, a[1] + (b[1] - a[1]) * t + (i % 2) * 0.0015 * offset] } }
    })
  return [
    { id: 'routes', title: 'Routes', kind: 'transit-route', color: 'map-kind-2', source: { type: 'features', features: [{ id: 'line-1', title: 'Line 1', geometry: { type: 'LineString', coordinates: route } }] } },
    { id: 'stops', title: 'Stops', kind: 'transit-stop', color: 'map-kind-4', marker: { symbol: 'stop' }, source: { type: 'features', features: [...along(36, 1), ...along(24, -1)] } },
    { id: 'stations', title: 'Stations', kind: 'transit-station', color: 'map-kind-5', marker: { symbol: 'station' }, source: { type: 'features', features: along(5, 0).map((feature, i) => ({ ...feature, id: `station-${i}`, title: `Station ${i + 1}` })) } },
  ]
}

/** A transit feed split into three layers: its routes (lines), its stops and its stations. `marker.symbol` puts a symbol in a layer's pins in place of the letter, and above the count in a cluster; where stops and stations share a cluster the banded pin shows each symbol with its count. The stops take a colour of their own, so a stop cluster is never read as a pin of the route. */
export const TransitSymbols: Story = {
  args: { points: [], layers: transitSpecs(), fit: true, clusterAbove: 5 },
  render: withDetails,
}

/** The dot marker draws the symbol small inside the dot, where a letter would be; a cluster is a bubble with its count. */
export const TransitSymbolsDot: Story = {
  args: { points: [], layers: transitSpecs(), fit: true, clusterAbove: 5, marker: { shape: 'dot' } },
  render: withDetails,
}

/** Six layers with `maxBands` 3: the three largest layers get a band and the rest share one grey "+N" band on top, so the pin is as tall as four bands need. */
export const MaxBands: Story = {
  args: { points: [], layers: labSpecs(6), fit: true, clustering: { maxBands: 3 } },
  render: withDetails,
}

/** `strategy: 'per-layer'` keeps each layer's clusters apart: where two layers meet, their pins and counts overlap. This is the defect the banded pin fixes and is shown as the baseline; `per-layer-hide` hides the colliding pin and so can hide the largest cluster of a town. */
export const PerLayerStrategy: Story = {
  args: { points: [], layers: labSpecs(3), fit: true, clustering: { strategy: 'per-layer' } },
  render: withDetails,
}

/** `marker` is a prop: the default `pin` (69 x 76), `compact` (the pin at 58 %, its own radius of 60) and `dot` (a 16 px dot with the layer's letter, count bubbles of 28, 36 and 46 px, radius 40). */
export const MarkerCompact: Story = {
  args: { points: [], layers: labSpecs(3), fit: true, marker: { shape: 'compact' } },
  render: withDetails,
}

/** The dot marker for overviews and small tiles: the letter inside the dot is the cue that is not colour. */
export const MarkerDot: Story = {
  args: { points: [], layers: labSpecs(3), fit: true, marker: { shape: 'dot' } },
  render: withDetails,
}

/** No layer is on: "Nothing is switched on." replaces an unexplained empty map, and the `empty` slot can word it. The map shows the world because the component has no default position. */
export const NothingOn: Story = {
  args: { points: [], layers: labSpecs(3), visible: [] },
  render: withDetails,
}

/** A live layer: the page polls a feed and replaces `features`; the component moves the markers in place on the canvas, rotates the arrow by `bearing`, and keeps the selected vehicle open by id. Here a timer simulates twenty buses every two seconds. The `status` slot is the page's "updated N s ago". Choose a bus; the details stay while it moves. */
export const LiveVehicles: Story = {
  args: { points: [] },
  render: (args) => ({
    components: { MapView },
    setup: () => {
      const origin: [number, number] = [11.355, 46.498]
      const state = Array.from({ length: 20 }, (_, i) => ({ id: `bus-${i}`, lng: origin[0] + (i % 5) * 0.01, lat: origin[1] + Math.floor(i / 5) * 0.01, bearing: (i * 37) % 360 }))
      const render = (): MapFeatureInput[] => state.map((bus) => ({ id: bus.id, title: `Bus ${bus.id.slice(4)}`, geometry: { type: 'Point', coordinates: [bus.lng, bus.lat] }, properties: { id: bus.id, bearing: bus.bearing, route: `R${bus.id.slice(4)}` } }))
      const layers = ref<MapLayerSpec[]>([{ id: 'buses', title: 'Buses', initial: 'B', color: 'map-kind-3', source: { type: 'live', features: render() } }])
      const updated = ref(new Date())
      const timer = setInterval(() => {
        for (const bus of state) {
          bus.lng += Math.sin((bus.bearing * Math.PI) / 180) * 0.0015
          bus.lat += Math.cos((bus.bearing * Math.PI) / 180) * 0.0015
        }
        layers.value = [{ ...layers.value[0]!, source: { type: 'live', features: render() } }]
        updated.value = new Date()
      }, 2000)
      onBeforeUnmount(() => clearInterval(timer))
      const style = (feature: { properties: Record<string, unknown> }) => ({ bearing: Number(feature.properties.bearing), label: String(feature.properties.route) })
      return { args, layers, updated, style, selected: ref<string | undefined>() }
    },
    template: `<MapView v-bind="args" v-model:selected="selected" :layers="layers" :feature-style="style" :center="[11.38, 46.515]" :zoom="12">
  <template #status><span class="rounded-control border border-line bg-surface px-2 py-1">20 buses, updated {{ updated.toLocaleTimeString() }}</span></template>
</MapView>`,
  }),
}

/** Two live layers with `marker: 'callout'` beside a layer of static places: every live feature is a small dot at its position, and from zoom 12 (`calloutMinZoom`) its `label` sits in a pill whose tail points at the dot. The pins of every layer, then the dots of every callout layer, claim their place before any pill, so a pill never covers a pin or a dot: one without room is left out until there is, and a feature without a label keeps only its dot. The pins keep their own placement and are always drawn. The points move every two seconds; zoom out below 12 to see the dots alone, and choose one to select it. */
export const LiveCallouts: Story = {
  args: { points: [] },
  render: (args) => ({
    components: { MapView },
    setup: () => {
      const origin: [number, number] = [11.33, 46.48]
      const moving = (prefix: string, shift: number) => Array.from({ length: 24 }, (_, i) => ({ id: `${prefix}-${i}`, lng: origin[0] + shift + (i % 6) * 0.01, lat: origin[1] + shift + Math.floor(i / 6) * 0.008, heading: (i * 53) % 360 }))
      const sets = { a: moving('a', 0), b: moving('b', 0.004) }
      const labelOf = (prefix: string, i: number) => (i % 7 === 6 ? '' : `${prefix.toUpperCase()}${i}`)
      const render = (prefix: 'a' | 'b'): MapFeatureInput[] => sets[prefix].map((point, i) => ({ id: point.id, title: `Point ${point.id}`, geometry: { type: 'Point', coordinates: [point.lng, point.lat] }, properties: { id: point.id, code: labelOf(prefix, i) } }))
      const places: MapFeatureInput[] = Array.from({ length: 8 }, (_, i) => ({ id: `place-${i}`, title: `Place ${i}`, geometry: { type: 'Point', coordinates: [origin[0] + 0.006 + (i % 4) * 0.013, origin[1] + 0.006 + Math.floor(i / 4) * 0.016] }, properties: { id: `place-${i}` } }))
      const layersOf = (): MapLayerSpec[] => [
        { id: 'places', title: 'Places', color: 'map-kind-1', source: { type: 'features', features: places } },
        { id: 'first', title: 'First set', color: 'map-kind-3', source: { type: 'live', marker: 'callout', features: render('a') } },
        { id: 'second', title: 'Second set', color: 'map-kind-6', source: { type: 'live', marker: 'callout', features: render('b') } },
      ]
      const layers = ref<MapLayerSpec[]>(layersOf())
      const timer = setInterval(() => {
        for (const point of [...sets.a, ...sets.b]) {
          point.lng += Math.sin((point.heading * Math.PI) / 180) * 0.0008
          point.lat += Math.cos((point.heading * Math.PI) / 180) * 0.0008
        }
        layers.value = layersOf()
      }, 2000)
      onBeforeUnmount(() => clearInterval(timer))
      const style = (feature: { properties: Record<string, unknown> }) => (typeof feature.properties.code === 'string' ? { label: feature.properties.code } : undefined)
      return { args, layers, style, selected: ref<string | undefined>() }
    },
    template: '<MapView v-bind="args" v-model:selected="selected" :layers="layers" :feature-style="style" :center="[11.358, 46.496]" :zoom="13" />',
  }),
}

/** What a feature or a layer holds is never read as markup: titles and values are text, only http and https addresses become links, and no script runs. The selected place carries `<img onerror>` as its title, a `javascript:` and a `data:` address, and a script tag as a value. */
export const HostileData: Story = {
  args: {
    points: [],
    layers: [
      {
        id: 'hostile',
        title: 'Hostile',
        source: {
          type: 'features',
          features: [
            {
              id: 'h',
              title: '<img src=x onerror=alert(1)>',
              geometry: { type: 'Point', coordinates: [11.35, 46.49] },
              properties: { note: '<script>alert(1)</script>', href: 'javascript:alert(1)', other: 'data:text/html,<b>x</b>', site: 'https://example.test/ok' },
            },
          ],
        },
      },
    ],
    fit: true,
    selected: 'hostile:h',
  },
  render: withDetails,
}

/** The details are the page's: the `detail` slot gets the record, its layer with `meta`, and `close`, and the `actions` slot adds buttons under either layout. Nothing is fetched by the map. */
export const CustomDetailsAndActions: Story = {
  args: { points: [], layers: labSpecs(2), fit: true, selected: 'acc:acc-3' },
  render: (args) => ({
    components: { MapView },
    setup: () => ({ args, selected: ref<string | undefined>(args.selected) }),
    template: `<MapView v-bind="args" v-model:selected="selected">
  <template #detail="{ record, layer }">
    <h3 class="text-ui font-bold">{{ record.title }}</h3>
    <p class="mt-1 text-body-sm text-ink-muted">On {{ layer.meta.distributionId }}</p>
  </template>
  <template #actions="{ record }">
    <a class="underline" :href="'https://example.test/records/' + encodeURIComponent(record.id)">Open record</a>
  </template>
</MapView>`,
  }),
}

/** Grouping is a contract: features that share a `parent` property are grouped by `groupByProperty`, and the list offers one row "N places here" that opens the group's details with its members; the page may fill the `group` slot. Zoom to 15 or more (the story starts there) and the Bressanone group opens: its parent stays in the centre, the other places sit on a ring around it over a disc, hover one to see the dashed connector, choose one and it takes the centre. Below that zoom the group is one marker with its size. */
export const Grouping: Story = {
  args: {
    points: [],
    center: [11.6505, 46.7137],
    zoom: 16,
    layers: [
      {
        id: 'parking',
        title: 'Parking',
        initial: 'P',
        source: {
          type: 'features',
          features: [
            { id: '607440', title: 'Bressanone station', geometry: { type: 'Point', coordinates: [11.6505, 46.7137] }, properties: { id: '607440' } },
            { id: '607440_0', title: '01 Priel', geometry: { type: 'Point', coordinates: [11.6505, 46.7137] }, properties: { id: '607440_0', parent: '607440' } },
            { id: '607440_1', title: '02 Rosslauf', geometry: { type: 'Point', coordinates: [11.6505, 46.7137] }, properties: { id: '607440_1', parent: '607440' } },
            { id: '105', title: 'P05 Laurin', geometry: { type: 'Point', coordinates: [11.3573, 46.4982] }, properties: { id: '105', parent: '105_facility' } },
          ],
        },
      },
    ],
    grouping: (features) => groupByProperty(features, 'parent'),
  },
  render: withDetails,
}

/** An area given as WKT is drawn on any map: `shape` takes a POLYGON or MULTIPOLYGON. An invalid text raises `error` and draws nothing. */
export const AreaShape: Story = {
  args: {
    points: [],
    layers: labSpecs(2),
    fit: true,
    shape: 'MULTIPOLYGON (((11.2 46.4, 11.5 46.4, 11.5 46.6, 11.2 46.6, 11.2 46.4)), ((11.6 46.65, 11.8 46.65, 11.8 46.8, 11.6 46.65)))',
  },
  render: withDetails,
}

/** The attribution is compliant by default: the style's credit, expanded at the start, folding to the (i) after the first move, and the OpenStreetMap credit with its licence link appended if a style leaves it out. `attribution` takes `full`, `compact` (folded from the start) or `{ custom, collapse }`; nothing removes the credit. */
export const AttributionCompact: Story = {
  args: { points: [], layers: labSpecs(1), fit: true, attribution: 'compact' },
  render: withDetails,
}

/** The expanded form, which never folds. */
export const AttributionFull: Story = {
  args: { points: [], layers: labSpecs(1), fit: true, attribution: 'full' },
  render: withDetails,
}

/** Lines and areas in the layer model: a layer of route lines and a zone, one of stops. Lines and areas are never clustered and never get a pin, at any zoom; the stops cluster as points. The features list holds one row per route. Choose a route: it is drawn thicker and its details show the scalar properties. */
export const Lines: Story = {
  args: {
    points: [],
    fit: true,
    layers: [
      {
        id: 'routes',
        title: 'Routes',
        initial: 'R',
        color: 'map-kind-4',
        source: {
          type: 'features',
          features: [
            { id: 'r1', title: 'Route 1 Bolzano - Merano', geometry: { type: 'LineString', coordinates: [[11.355, 46.498], [11.29, 46.55], [11.22, 46.62], [11.159, 46.669]] }, properties: { route_short_name: '1', route_id: 'r1' } },
            { id: 'r2', title: 'Route 2 Bolzano - Bressanone', geometry: { type: 'LineString', coordinates: [[11.355, 46.498], [11.45, 46.6], [11.55, 46.66], [11.657, 46.716]] }, properties: { route_short_name: '2', route_id: 'r2' } },
            { id: 'zone', title: 'Old town zone', geometry: { type: 'Polygon', coordinates: [[[11.34, 46.49], [11.37, 46.49], [11.37, 46.51], [11.34, 46.51], [11.34, 46.49]]] }, properties: { kind: 'zone' } },
          ],
        },
      },
      {
        id: 'stops',
        title: 'Stops',
        initial: 'S',
        color: 'map-kind-2',
        source: { type: 'features', features: Array.from({ length: 30 }, (_, i) => ({ id: `s${i}`, title: `Stop ${i}`, geometry: { type: 'Point' as const, coordinates: [11.16 + i * 0.0085, 46.5 + (i % 5) * 0.03] as [number, number] }, properties: { id: `s${i}` } })) },
      },
    ],
  },
  render: withDetails,
}

/** Network and live vehicles: a static GTFS-like network (route lines and clustered stops) and a live layer of vehicles on one map, each its own layer with its own `meta`. The vehicles move in place every two seconds without the network being touched; they are drawn above it and never merge with its clusters; choose a stop and then a vehicle, both are in "Features in view" and both show their own details. In a page the network is a `tiles` layer from a distribution's `preview.tiles` and the vehicles a `live` layer a helper fills by polling the feed; here both are held by the page. */
export const NetworkAndLiveVehicles: Story = {
  args: { points: [] },
  render: (args) => ({
    components: { MapView },
    setup: () => {
      const stops: MapFeatureInput[] = Array.from({ length: 60 }, (_, i) => ({ id: `stop-${i}`, title: `Stop ${i}`, geometry: { type: 'Point', coordinates: [11.28 + (i % 12) * 0.01, 46.47 + Math.floor(i / 12) * 0.012] }, properties: { stop_id: `stop-${i}` } }))
      const shapes: MapFeatureInput[] = [0, 1, 2].map((r) => ({ id: `route-${r}`, title: `Route ${r + 1}`, geometry: { type: 'LineString', coordinates: [[11.28, 46.47 + r * 0.012], [11.34, 46.48 + r * 0.012], [11.39, 46.47 + r * 0.012]] }, properties: { route_short_name: String(r + 1) } }))
      const network: MapLayerSpec = { id: 'sta.gtfs', title: 'GTFS static', initial: 'G', color: 'map-kind-2', meta: { distributionId: 'sta.gtfs' }, source: { type: 'features', features: [...stops, ...shapes] } }
      const state = Array.from({ length: 12 }, (_, i) => ({ id: `bus-${i}`, lng: 11.28 + (i % 6) * 0.02, lat: 46.47 + Math.floor(i / 6) * 0.012, bearing: 80 + i * 5 }))
      const snapshot = (): MapFeatureInput[] => state.map((bus) => ({ id: bus.id, title: `Bus ${bus.id.slice(4)}`, geometry: { type: 'Point', coordinates: [bus.lng, bus.lat] }, properties: { id: bus.id, bearing: bus.bearing, route_id: `r${bus.id.slice(4)}` } }))
      const vehicles = ref<MapLayerSpec>({ id: 'sta.gtfs-rt', title: 'GTFS-RT vehicles', initial: 'V', color: 'map-kind-3', meta: { distributionId: 'sta.gtfs-rt' }, source: { type: 'live', features: snapshot() } })
      const updated = ref(new Date())
      const timer = setInterval(() => {
        for (const bus of state) {
          bus.lng += Math.sin((bus.bearing * Math.PI) / 180) * 0.0008
          bus.lat += Math.cos((bus.bearing * Math.PI) / 180) * 0.0008
        }
        vehicles.value = { ...vehicles.value, source: { type: 'live', features: snapshot() } }
        updated.value = new Date()
      }, 2000)
      onBeforeUnmount(() => clearInterval(timer))
      const style = (feature: { properties: Record<string, unknown> }) => ({ bearing: Number(feature.properties.bearing), label: `R${String(feature.properties.route_id).slice(1)}` })
      return { args, network, vehicles, updated, style, selected: ref<string | undefined>() }
    },
    template: `<MapView v-bind="args" v-model:selected="selected" :layers="[network, vehicles]" :feature-style="style" :center="[11.33, 46.485]" :zoom="12">
  <template #status><span class="rounded-control border border-line bg-surface px-2 py-1">12 vehicles, updated {{ updated.toLocaleTimeString() }}</span></template>
  <template #actions="{ record, layer }"><span class="text-body-sm text-ink-muted">{{ layer.meta.distributionId }} · {{ record.id }}</span></template>
</MapView>`,
  }),
}

/** Server tiles and a live layer on one map, with switches for the layers: the tiles are geo-api's points of interest (this needs a network connection), the vehicles are simulated. Switching a layer on or off, or a vehicle update, never makes the tiles load again. The public geo-api endpoint ignores `clusterradius`, so its clusters can overlap here; that is the endpoint, not the map: the geo-api branch with layer ingest honours the parameter (its `DOCUMENTATION.md`), and the page asks for it with `serverClustering`. */
export const ServerTilesAndLive: Story = {
  args: { points: [] },
  render: (args) => ({
    components: { MapView },
    setup: () => {
      const tilesLayer: MapLayerSpec = {
        id: 'poi',
        title: 'Points of interest',
        initial: 'P',
        color: 'map-kind-1',
        source: { type: 'tiles', url: 'https://geo.api.opendatahub.com/api/tiles/odhactivitypoi/{z}/{x}/{y}.pbf', layers: ['odhactivitypoi'], maxzoom: 14, serverClustering: true },
      }
      const extra: MapLayerSpec = { id: 'extra', title: 'Extra places', initial: 'E', color: 'map-kind-5', source: { type: 'features', features: Array.from({ length: 6 }, (_, i) => ({ id: `e${i}`, title: `Extra ${i}`, geometry: { type: 'Point' as const, coordinates: [11.3 + i * 0.02, 46.5] as [number, number] }, properties: {} })) } }
      const state = Array.from({ length: 10 }, (_, i) => ({ id: `bus-${i}`, lng: 11.3 + i * 0.01, lat: 46.49 + (i % 3) * 0.01, bearing: 90 }))
      const snapshot = (): MapFeatureInput[] => state.map((bus) => ({ id: bus.id, title: `Bus ${bus.id.slice(4)}`, geometry: { type: 'Point', coordinates: [bus.lng, bus.lat] }, properties: { id: bus.id } }))
      const vehicles = ref<MapLayerSpec>({ id: 'buses', title: 'Buses', initial: 'B', color: 'map-kind-3', source: { type: 'live', features: snapshot() } })
      const timer = setInterval(() => {
        for (const bus of state) bus.lng += 0.0006
        vehicles.value = { ...vehicles.value, source: { type: 'live', features: snapshot() } }
      }, 1000)
      onBeforeUnmount(() => clearInterval(timer))
      const visible = ref<string[]>(['poi', 'extra', 'buses'])
      const toggle = (id: string) => (visible.value = visible.value.includes(id) ? visible.value.filter((entry) => entry !== id) : [...visible.value, id])
      return { args, layers: [tilesLayer, extra], vehicles, visible, toggle }
    },
    template: `<div class="flex h-full flex-col gap-2">
  <div class="flex gap-2"><button v-for="id in ['poi', 'extra', 'buses']" :key="id" :data-toggle="id" type="button" class="rounded-control border border-line px-2 py-1 text-body-sm" @click="toggle(id)">{{ visible.includes(id) ? 'Hide' : 'Show' }} {{ id }}</button></div>
  <div class="min-h-0 flex-1"><MapView v-bind="args" v-model:visible="visible" :layers="[...layers, vehicles]" :center="[11.35, 46.5]" :zoom="9" /></div>
</div>`,
  }),
}

/** Two hundred stations in groups of three (a facility and two platforms at one place) at zoom 9: below the expand zoom each group is one point weighted by its size, so the groups cluster with their neighbours and the clusters count every station; none of the 200 is drawn as its own overlapping marker. Zoom in to 15 and a group opens into its centre and satellites. */
export const ManyGroupedStations: Story = {
  args: {
    points: [],
    center: [11.3, 46.6],
    zoom: 9,
    layers: [
      {
        id: 'stations',
        title: 'Stations',
        initial: 'S',
        color: 'map-kind-2',
        source: {
          type: 'features',
          features: Array.from({ length: 67 }, (_, g) => {
            const lng = 10.6 + ((g * 37) % 100) * 0.0145
            const lat = 46.3 + ((g * 53) % 100) * 0.0058
            const at = (id: string, parent?: string): MapFeatureInput => ({ id, title: `Station ${id}`, geometry: { type: 'Point', coordinates: [lng, lat] }, properties: { id, ...(parent ? { parent } : {}) } })
            return [at(`s${g}`), at(`s${g}a`, `s${g}`), at(`s${g}b`, `s${g}`)]
          }).flat().slice(0, 200),
        },
      },
    ],
    grouping: (features) => groupByProperty(features, 'parent'),
  },
  render: withDetails,
}

/** A tile layer whose features are known by the record id in their `data`, not by their tile id: `recordIdProperty: 'record'`. The stub tiles give two neighbouring features one record, as the parts of one record are: they are one entry in the list, choosing either selects and draws both, and `selected` holds `places:<record id>`. The buttons select from outside by record id, as a shared link does: a record the tiles hold is selected once drawn, one they do not ends in `selection-not-found`. The tiles are a local stand-in, so no network is needed. */
export const TilesByRecordId: Story = {
  args: { points: [] },
  render: (args) => ({
    components: { MapView },
    setup: () => {
      const layers: MapLayerSpec[] = [
        { id: 'places', title: 'Places', initial: 'P', color: 'map-kind-2', source: { type: 'tiles', url: 'stub://tiles/layer/places/{z}/{x}/{y}.pbf?records', layers: ['points'], minzoom: 10, maxzoom: 10, recordIdProperty: 'record' } },
      ]
      const selected = ref<string | undefined>()
      const error = ref<string>()
      const onError = (event: MapErrorEvent) => (error.value = `${event.code}: ${event.message}`)
      const choose = (key: string) => {
        error.value = undefined
        selected.value = key
      }
      return { args, layers, selected, error, onError, choose }
    },
    template: `<div class="flex h-full flex-col gap-2">
  <div class="flex flex-wrap items-center gap-2 text-body-sm">
    <button type="button" class="rounded-control border border-line px-2 py-1" @click="choose('places:R10-544-362-2')">Select R10-544-362-2</button>
    <button type="button" class="rounded-control border border-line px-2 py-1" @click="choose('places:R10-544-362-9')">Select R10-544-362-9</button>
    <span>selected: <code>{{ selected ?? 'none' }}</code></span>
    <span v-if="error" role="status">{{ error }}</span>
  </div>
  <div class="min-h-0 flex-1"><MapView v-bind="args" v-model:selected="selected" :layers="layers" :center="[11.42, 46.44]" :zoom="10.5" @error="onError" /></div>
</div>`,
  }),
}

/** Four tile layers, two titled Routes and two Stops (two distributions of one dataset), all starting above the map's zoom: one notice names each title once ("Zoom in to see Routes and Stops") and its button goes to the lowest `minzoom`, 10. A list of more than three titles keeps the first two and counts the rest ("Routes, Stops and 2 more"); `locale` sets the conjunction, and `labels.zoomToLayers` and `labels.moreLayers` translate the sentence. The tiles are a local stand-in, so no network is needed. */
export const ZoomNotice: Story = {
  args: {
    points: [],
    center: [11.42, 46.44],
    zoom: 6,
    layers: [
      { id: 'gtfs.routes', title: 'Routes', initial: 'R', color: 'map-kind-4', source: { type: 'tiles', url: 'stub://tiles/layer/gtfs-routes/{z}/{x}/{y}.pbf', layers: ['points'], minzoom: 12, maxzoom: 14 } },
      { id: 'gtfs.stops', title: 'Stops', initial: 'S', color: 'map-kind-2', source: { type: 'tiles', url: 'stub://tiles/layer/gtfs-stops/{z}/{x}/{y}.pbf', layers: ['points'], minzoom: 10, maxzoom: 14 } },
      { id: 'netex.routes', title: 'Routes', initial: 'R', color: 'map-kind-5', source: { type: 'tiles', url: 'stub://tiles/layer/netex-routes/{z}/{x}/{y}.pbf', layers: ['points'], minzoom: 12, maxzoom: 14 } },
      { id: 'netex.stops', title: 'Stops', initial: 'S', color: 'map-kind-1', source: { type: 'tiles', url: 'stub://tiles/layer/netex-stops/{z}/{x}/{y}.pbf', layers: ['points'], minzoom: 11, maxzoom: 14 } },
    ],
  },
}
