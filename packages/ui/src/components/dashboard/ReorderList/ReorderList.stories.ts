// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ReorderList from './ReorderList.vue'

const meta = {
  title: 'Components/Dashboard/ReorderList',
  component: ReorderList,
  args: {
    label: 'Widgets',
    items: [
      { id: 'map', label: 'Map with dataset rail', description: 'Full width' },
      { id: 'chart', label: 'Time series chart', description: 'Half width' },
      { id: 'links', label: 'Databrowser table links', description: 'Half width' },
    ],
  },
  render: (args) => ({ components: { ReorderList }, setup: () => ({ args }), template: '<div class="max-w-[420px]"><ReorderList v-bind="args" /></div>' }),
} satisfies Meta<typeof ReorderList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
