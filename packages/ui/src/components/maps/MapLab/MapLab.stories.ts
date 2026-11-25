// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { layersFor } from './lab-data'
import { presets } from './lab-pins'
import MapLab from './MapLab.vue'

const meta = {
  title: 'Prototypes/Map lab',
  component: MapLab,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof MapLab>

export default meta
type Story = StoryObj<typeof meta>

const legendOf = (count: number) => `<ul class="flex gap-4 p-3 text-body-sm">${layersFor(count).map((layer) => `<li><b>${layer.letter}</b> ${layer.label}</li>`).join('')}</ul>`

function grid(panels: Array<{ mode: string; preset?: string; radius?: number; layers?: number; title: string; note: string }>, zoom: number, middle: [number, number] = [11.4, 46.62]) {
  return () => ({
    components: { MapLab },
    setup() {
      const view = ref<{ center: [number, number]; zoom: number }>({ center: middle, zoom })
      return { panels, view, update: (c: [number, number], z: number) => (view.value = { center: c, zoom: z }) }
    },
    template: `<div>${legendOf(Math.max(3, ...panels.map((panel) => panel.layers ?? 3)))}<div class="grid grid-cols-2 gap-3 p-3">
  <div v-for="panel in panels" :key="panel.title" class="h-[430px]">
    <MapLab :mode="panel.mode" :preset="panel.preset" :cluster-radius="panel.radius" :layer-count="panel.layers" :title="panel.title" :note="panel.note" :center="view.center" :zoom="view.zoom" @view="update" />
  </div>
</div></div>`,
  })
}
/** The same 1,750 places of three layers (accommodation, parking, bike sharing) under four clustering policies. The maps move together: pan or zoom one. */
export const CrossLayerClustering: Story = {
  args: { mode: 'per-layer', title: '' },
  render: grid(
    [
      { mode: 'per-layer', title: 'a. Per layer, collisions allowed', note: 'one cluster per layer; clusters of different layers overlap' },
      { mode: 'per-layer-hide', title: 'b. Per layer, smaller one hidden', note: 'colliding markers are hidden; the layer drawn last wins' },
      { mode: 'merged-ring', title: 'c. One cluster, ring breakdown', note: 'all layers cluster together; the ring shows each layer\'s share' },
      { mode: 'merged-chips', title: 'd. One cluster, chips per layer', note: 'all layers cluster together; one chip per layer with its count' },
      { mode: 'merged-pin', title: 'e. Grown pin, stacked chips', note: 'today\'s pin where one layer; the pin grows and holds the chips where several share a cluster' },
    ],
    8,
  ),
}

/** The towns, where the layers overlap most. */
export const CrossLayerClusteringTowns: Story = {
  args: { mode: 'per-layer', title: '' },
  render: grid(
    [
      { mode: 'per-layer', title: 'a. Per layer, collisions allowed', note: 'zoom 10.5, Bolzano' },
      { mode: 'per-layer-hide', title: 'b. Per layer, smaller one hidden', note: 'zoom 10.5, Bolzano' },
      { mode: 'merged-ring', title: 'c. One cluster, ring breakdown', note: 'zoom 10.5, Bolzano' },
      { mode: 'merged-chips', title: 'd. One cluster, chips per layer', note: 'zoom 10.5, Bolzano' },
      { mode: 'merged-pin', title: 'e. Grown pin, stacked chips', note: 'zoom 10.5, Bolzano' },
    ],
    10.5,
    [11.355, 46.5],
  ),
}

const radii = (id: keyof typeof presets) => presets[id].radius

/** Marker size against cluster radius, per-layer clusters with collisions allowed so overlap shows. */
export const PinPresets: Story = {
  args: { mode: 'per-layer', title: '' },
  render: grid(
    [
      { mode: 'per-layer', preset: 'pin69', radius: radii('pin69'), title: `Pin 69x76, radius ${radii('pin69')} px`, note: 'the design system today' },
      { mode: 'per-layer', preset: 'pin69', radius: 50, title: 'Pin 69x76, radius 50 px', note: 'the Databrowser radius: too small for this pin' },
      { mode: 'per-layer', preset: 'pin40', radius: radii('pin40'), title: `Pin 40x46, radius ${radii('pin40')} px`, note: 'compact pin, count in the disc' },
      { mode: 'per-layer', preset: 'dot', radius: radii('dot'), title: `Dot and count bubble, radius ${radii('dot')} px`, note: 'colour only, no letter' },
    ],
    8,
  ),
}

export const PinPresetsTowns: Story = {
  args: { mode: 'per-layer', title: '' },
  render: grid(
    [
      { mode: 'per-layer', preset: 'pin69', radius: radii('pin69'), title: `Pin 69x76, radius ${radii('pin69')} px`, note: 'zoom 10.5, Bolzano' },
      { mode: 'per-layer', preset: 'pin69', radius: 50, title: 'Pin 69x76, radius 50 px', note: 'zoom 10.5, Bolzano' },
      { mode: 'per-layer', preset: 'pin40', radius: radii('pin40'), title: `Pin 40x46, radius ${radii('pin40')} px`, note: 'zoom 10.5, Bolzano' },
      { mode: 'per-layer', preset: 'dot', radius: radii('dot'), title: `Dot and count bubble, radius ${radii('dot')} px`, note: 'zoom 10.5, Bolzano' },
    ],
    10.5,
    [11.355, 46.5],
  ),
}

const versusToday = [
  { mode: 'per-layer', title: 'a. Today: one pin per layer', note: 'pin 69x76, radius 103 px' },
  { mode: 'merged-pin', title: 'e. Grown pin, stacked chips', note: 'single layer: as today; several layers: pin 86x95, radius 128 px' },
]

/** The user's decision: today's pin and radius for single-layer pins; where layers share a cluster the pin grows and its head holds the chips. */
export const GrownPinVersusToday: Story = {
  args: { mode: 'per-layer', title: '' },
  render: grid(versusToday, 8),
}

export const GrownPinVersusTodayTowns: Story = {
  args: { mode: 'per-layer', title: '' },
  render: grid(versusToday.map((panel) => ({ ...panel, note: `${panel.note}; zoom 10.5` })), 10.5, [11.355, 46.5]),
}

/** Five layers on one map: four or more layers show the two largest and "+N" for the rest. */
export const GrownPinFiveLayers: Story = {
  args: { mode: 'per-layer', title: '' },
  render: grid(
    [
      { mode: 'per-layer', layers: 5, title: 'a. Today, five layers', note: 'pin 69x76, radius 103 px' },
      { mode: 'merged-pin', layers: 5, title: 'e. Grown pin, five layers', note: 'top two chips and +N' },
    ],
    10.5,
    [11.355, 46.5],
  ),
}
