// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Histogram from './Histogram.vue'

const meta = {
  title: 'Components/Data display/Histogram',
  component: Histogram,
  args: { values: [3, 5, 8, 14, 22, 34, 44, 50, 56, 60, 52, 42, 34, 26, 18, 12, 8, 4], size: 'sm' },
} satisfies Meta<typeof Histogram>

export default meta
type Story = StoryObj<typeof meta>

export const Small: Story = {}

export const Medium: Story = { args: { size: 'md' } }

export const Large: Story = { args: { size: 'lg', label: 'Distribution of numeric values' } }
