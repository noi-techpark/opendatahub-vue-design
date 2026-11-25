// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { layersFor } from './lab-data'
import { grownPinSvg, grownRadius, radiusMargin } from './lab-grown-pin'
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
      { mode: 'merged-pin', title: 'e. Banded head', note: 'today\'s pin; where layers share a cluster the head is split into one band per layer' },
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
      { mode: 'merged-pin', title: 'e. Banded head', note: 'zoom 10.5, Bolzano' },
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
  { mode: 'merged-pin', title: 'e. Banded head', note: 'single layer: as today; head split in bands, taller from 3 layers; radius from the tallest pin' },
]

/** The user's decision: today's pin and radius; where layers share a cluster the coloured head is split into one band per layer, clipped to the head, the total in the white part. */
export const GrownPinVersusToday: Story = {
  args: { mode: 'per-layer', title: '' },
  render: grid(versusToday, 8),
}

export const GrownPinVersusTodayTowns: Story = {
  args: { mode: 'per-layer', title: '' },
  render: grid(versusToday.map((panel) => ({ ...panel, note: `${panel.note}; zoom 10.5` })), 10.5, [11.355, 46.5]),
}

/** Five layers on one map: the pin grows taller, upward, by exactly one band per layer. */
export const GrownPinFiveLayers: Story = {
  args: { mode: 'per-layer', title: '' },
  render: grid(
    [
      { mode: 'per-layer', layers: 5, title: 'a. Today, five layers', note: 'pin 69x76, radius 103 px' },
      { mode: 'merged-pin', layers: 5, title: 'e. Banded head, five layers', note: 'four bands then +1, radius 166 px' },
    ],
    10.5,
    [11.355, 46.5],
  ),
}

/** Two to five layers: the pin grows from three layers on; with more than four layers the fifth band is a grey +N. */
export const GrownPinTwoToFiveLayers: Story = {
  args: { mode: 'per-layer', title: '' },
  render: grid(
    [2, 3, 4, 5].map((layers) => ({ mode: 'merged-pin', layers, title: `e. Banded pin, ${layers} layers`, note: `radius ${grownRadius(layers)} px` })),
    10.5,
    [11.355, 46.5],
  ),
}

/** Six to eight layers: still four bands and one +N, so the pin stops growing. */
export const GrownPinSixToEightLayers: Story = {
  args: { mode: 'per-layer', title: '' },
  render: grid(
    [6, 7, 8].map((layers) => ({ mode: 'merged-pin', layers, title: `e. Banded pin, ${layers} layers`, note: `radius ${grownRadius(layers)} px` })),
    10.5,
    [11.355, 46.5],
  ),
}

/** The banded pin at 1x and enlarged 3x (vector), for 2, 3, 4, 5 and 8 layers. */
export const GrownPinCloseup: Story = {
  args: { mode: 'per-layer', title: '' },
  render: () => ({
    setup() {
      const palette = ['rgb(168,117,240)', 'rgb(237,97,97)', 'rgb(18,164,91)', 'rgb(219,115,24)', 'rgb(78,144,235)', 'rgb(19,158,171)', 'rgb(145,149,17)', 'rgb(236,82,185)']
      const letters = ['A', 'P', 'B', 'E', 'S', 'C', 'M', 'T']
      const counts = [1234, 237, 63, 39, 12, 9, 4, 3]
      const pins = [2, 3, 4, 5, 8].map((n) => ({ n, svg: grownPinSvg(counts.slice(0, n).map((count, i) => ({ letter: letters[i]!, color: palette[i]!, count })), '#111', '#fff') }))
      return { pins }
    },
    template: `<div class="flex items-end gap-6 bg-surface-muted p-6"><div v-for="pin in pins" :key="pin.n" class="text-center text-body-sm"><div :style="{ filter: 'drop-shadow(0 4px 2px rgba(0,0,0,.25))' }" v-html="pin.svg" /> {{ pin.n }}</div></div>
<div class="flex items-end gap-10 bg-surface-muted p-6" style="zoom: 3"><div v-for="pin in pins" :key="pin.n" :style="{ filter: 'drop-shadow(0 4px 2px rgba(0,0,0,.25))' }" v-html="pin.svg" /></div>`,
  }),
}

/** The radius against the tallest pin: eight layers (four bands and +N) at the pin's diagonal (128 px) and at 1.15, 1.3 and 1.5 times it; 1.3 is the margin the component uses. */
export const GrownPinRadiusSweep: Story = {
  args: { mode: 'per-layer', title: '' },
  render: grid(
    [1, 1.15, 1.3, 1.5].map((factor) => ({ mode: 'merged-pin', layers: 8, radius: Math.round(grownRadius(8) / radiusMargin * factor), title: `e. Banded pin, 8 layers, radius ${Math.round(grownRadius(8) / radiusMargin * factor)} px`, note: `${factor} x the pin's diagonal` })),
    10.5,
    [11.355, 46.5],
  ),
}
