// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import IntervalChart from './IntervalChart.vue'

const meta = {
  title: 'Components/Data display/IntervalChart',
  component: IntervalChart,
  args: {
    values: [26, 29, 24, 28, 28, 27, 25, 30, 28, 24, 27, 180, 178, 183, 27, 28, 25, 29, 26, 27, 25, 28, 26, 24],
    threshold: 30,
    label: 'Interval between updates over the last 24 hours; bars above the 30 second line miss the rule',
    startLabel: '00:00',
    thresholdLabel: 'line = 30 s',
    endLabel: 'now',
  },
} satisfies Meta<typeof IntervalChart>

export default meta
type Story = StoryObj<typeof meta>

export const WithGap: Story = {}

export const Conforming: Story = { args: { values: [26, 29, 24, 28, 28, 27, 25, 30, 28, 24, 27, 26] } }
