// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import GeometryEditor from './GeometryEditor.vue'

const meta = {
  title: 'Components/Maps/GeometryEditor',
  component: GeometryEditor,
  parameters: { showcase: { viewports: [1280, 375], height: 700 } },
  render: (args) => ({
    components: { GeometryEditor },
    setup: () => ({ args, wkt: ref(args.modelValue ?? '') }),
    template: '<div class="flex flex-col gap-3"><GeometryEditor v-bind="args" v-model="wkt" /><p class="font-mono text-body-sm text-ink-muted">{{ wkt || "(no shape)" }}</p></div>',
  }),
} satisfies Meta<typeof GeometryEditor>

export default meta
type Story = StoryObj<typeof meta>

/** An empty editor: draw a polygon with the button, or type WKT in the field below the map. Drawing writes the text, typing redraws the shape. */
export const Empty: Story = {}

/** A polygon given as WKT is drawn and fitted, and can be reshaped: drag a corner, drag a midpoint to add one, or drag the whole shape. */
export const Polygon: Story = {
  args: { modelValue: 'POLYGON ((11.33 46.48, 11.38 46.48, 11.38 46.51, 11.33 46.51, 11.33 46.48))' },
}

/** `geometryType` picks what the editor draws and accepts; here a single position. */
export const Point: Story = {
  args: { geometryType: 'Point', modelValue: 'POINT (11.3547 46.4983)' },
}

export const Line: Story = {
  args: { geometryType: 'LineString', modelValue: 'LINESTRING (11.33 46.49, 11.35 46.5, 11.38 46.5)' },
}

/** Text that is not valid WKT, or is another kind of shape, puts the field in an error state with a message and emits `validate`; the last good shape stays on the map. */
export const Invalid: Story = {
  args: { modelValue: 'POLYGON ((11.33 46.48, 11.38 46.48, 11.38 46.51' },
}

/** `readonly` shows the shape without tools, editing or typing. */
export const ReadOnly: Story = {
  args: { readonly: true, modelValue: 'POLYGON ((11.33 46.48, 11.38 46.48, 11.38 46.51, 11.33 46.51, 11.33 46.48))' },
}

/** Without the text field the editor is only the map and its tools. */
export const WithoutText: Story = {
  args: { showText: false, modelValue: 'POLYGON ((11.33 46.48, 11.38 46.48, 11.38 46.51, 11.33 46.51, 11.33 46.48))' },
}
