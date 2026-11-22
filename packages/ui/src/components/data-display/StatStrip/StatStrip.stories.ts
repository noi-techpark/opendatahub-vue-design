// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StatStrip from './StatStrip.vue'

const meta = {
  title: 'Components/Data display/StatStrip',
  component: StatStrip,
  parameters: { layout: 'fullscreen', showcase: { viewports: [1280, 375] } },
  args: {
    title: 'The platform\nin numbers',
    stats: [
      { value: '240+', label: 'datasets' },
      { value: '5', label: 'dataspaces' },
      { value: '40+', label: 'web components' },
      { value: '27', label: 'use cases' },
    ],
  },
} satisfies Meta<typeof StatStrip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ThreeFigures: Story = {
  args: {
    stats: [
      { value: '240+', label: 'datasets' },
      { value: '5', label: 'dataspaces' },
      { value: '27', label: 'use cases' },
    ],
  },
}
