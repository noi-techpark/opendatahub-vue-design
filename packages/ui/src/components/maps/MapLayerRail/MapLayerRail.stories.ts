// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import MapLayerRail from './MapLayerRail.vue'

const meta = {
  title: 'Components/Maps/MapLayerRail',
  component: MapLayerRail,
  args: {
    title: 'Distributions on the map',
    selected: [],
    allLabel: 'Show all',
    clearLabel: 'Hide all',
    layers: [
      { id: 'inventory', label: 'Parking stations, inventory', description: 'Static', color: 'map-kind-1' },
      { id: 'facilities', label: 'Parking facilities, inventory', description: 'Static', color: 'map-kind-2' },
      { id: 'gtfs', label: 'GTFS static', description: 'Static', color: 'map-kind-3' },
    ],
  },
  render: (args) => ({
    components: { MapLayerRail },
    setup: () => ({ args, selected: ref(args.layers.map((layer) => layer.id)) }),
    template:
      '<MapLayerRail v-bind="args" v-model:selected="selected"><div class="flex h-80 items-center justify-center rounded-control border border-line bg-surface-muted text-body-sm text-ink-muted">The map goes here: {{ selected.join(", ") || "nothing" }}</div></MapLayerRail>',
  }),
} satisfies Meta<typeof MapLayerRail>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithListedRows: Story = {
  args: {
    summary: '4 distributions · 3 on the map',
    layers: [
      { id: 'inventory', label: 'Parking stations, inventory', description: 'Static', color: 'map-kind-1' },
      { id: 'facilities', label: 'Parking facilities, inventory', description: 'Static', color: 'map-kind-2' },
      { id: 'gtfs', label: 'GTFS static', description: 'Static', color: 'map-kind-3' },
      {
        kind: 'listed',
        id: 'occupancy',
        label: 'Occupancy history',
        meta: 'parking-stations.bolzano.occupancy',
        note: 'Not on the map',
        href: '/datasets/parking-stations/occupancy',
        linkLabel: 'Open page',
      },
    ],
  },
}

export const WithSymbols: Story = {
  args: {
    summary: 'Routes and stops of a timetable, and a station',
    layers: [
      { id: 'routes', label: 'GTFS static, routes', description: 'Static', color: 'map-kind-3', initial: 'R' },
      { id: 'stops', label: 'GTFS static, stops', description: 'Static', color: 'map-kind-4', initial: 'S', marker: { symbol: 'stop' } },
      { id: 'stations', label: 'Stations', description: 'Static', color: 'map-kind-5', marker: { symbol: 'station' } },
    ],
  },
}

const manyLayers = Array.from({ length: 12 }, (_, index) => ({
  id: `layer-${index}`,
  label: `Parking facilities, ${['inventory', 'occupancy', 'tariffs', 'forecast'][index % 4]} ${index + 1}`,
  description: 'Static',
  color: `map-kind-${(index % 8) + 1}`,
}))

export const TiedToTheMap: Story = {
  args: { layers: manyLayers, tied: true, filterLabel: 'Filter layers', summary: '12 layers' },
  render: (args) => ({
    components: { MapLayerRail },
    setup: () => ({ args, selected: ref(args.layers.map((layer) => layer.id)) }),
    template:
      '<MapLayerRail v-bind="args" v-model:selected="selected"><div class="flex h-[420px] items-center justify-center rounded-control border border-line bg-surface-muted text-body-sm text-ink-muted">The map decides the height; the list scrolls.</div></MapLayerRail>',
  }),
  parameters: { showcase: { viewports: [1280] } },
}
