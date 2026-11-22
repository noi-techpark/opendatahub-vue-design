// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Tag from './Tag.vue'

const meta = {
  title: 'Components/Data display/Tag',
  component: Tag,
  args: { tone: 'success' },
  argTypes: {
    tone: { control: 'select', options: ['success', 'warning', 'danger', 'outline', 'dark', 'muted', 'plain'] },
  },
  render: (args) => ({
    components: { Tag },
    setup: () => ({ args }),
    template: '<Tag v-bind="args">Open</Tag>',
  }),
} satisfies Meta<typeof Tag>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Tones: Story = {
  render: () => ({
    components: { Tag },
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <Tag tone="plain">Mobility</Tag>
        <Tag tone="success">Open</Tag>
        <Tag tone="outline">Real-time</Tag>
        <Tag tone="warning">Upon request</Tag>
        <Tag tone="muted">Deprecated · Archived</Tag>
        <Tag tone="danger">Deprecated · Archived from 31.03.2027</Tag>
        <Tag tone="dark">Dark</Tag>
      </div>`,
  }),
}
