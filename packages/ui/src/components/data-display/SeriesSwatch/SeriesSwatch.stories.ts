// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SeriesSwatch from './SeriesSwatch.vue'
import { seriesStyle, STYLE_COUNT } from '../SeriesChart/model/seriesStyle'

const meta = {
  title: 'Components/Data display/SeriesSwatch',
  component: SeriesSwatch,
  args: { kind: 'number', look: seriesStyle(0) },
} satisfies Meta<typeof SeriesSwatch>

export default meta
type Story = StoryObj<typeof meta>

/** A number series: its line in the colour of its style, with the marker that tells it apart without colour. */
export const Number: Story = {}

/** A series of text states: three of the tints the states are drawn in. */
export const States: Story = { args: { kind: 'string' } }

/** Past the eighth style the palette repeats with a dashed line and other markers. */
export const Dashed: Story = { args: { look: seriesStyle(8) } }

/** Every style `seriesStyle` hands out, by the index of the series in the page. */
export const AllStyles: Story = {
  render: () => ({
    components: { SeriesSwatch },
    setup: () => ({ styles: Array.from({ length: STYLE_COUNT }, (_, i) => ({ index: i, look: seriesStyle(i) })) }),
    template: `
      <ul class="grid grid-cols-4 gap-x-6 gap-y-3 text-body-sm">
        <li v-for="s in styles" :key="s.index" class="flex items-center gap-2"><SeriesSwatch kind="number" :look="s.look" />Series {{ s.index + 1 }}</li>
      </ul>`,
  }),
}
