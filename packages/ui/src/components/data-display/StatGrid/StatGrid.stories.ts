// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StatGrid from './StatGrid.vue'

const meta = {
  title: 'Components/Data display/StatGrid',
  component: StatGrid,
  args: {
    items: [
      { value: '1.2M', label: 'Records' },
      { value: '14', label: 'Fields' },
      { value: '21.2K', label: 'Views · 30 days' },
      { value: '3.8K', label: 'Downloads · 30 days' },
    ],
  },
} satisfies Meta<typeof StatGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
