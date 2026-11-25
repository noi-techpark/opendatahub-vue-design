// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import WidgetFrame from './WidgetFrame.vue'

const meta = {
  title: 'Components/Dashboard/WidgetFrame',
  component: WidgetFrame,
  args: { title: 'Time series chart' },
  render: (args) => ({
    components: { WidgetFrame },
    setup: () => ({ args }),
    template: '<div class="h-56 max-w-[420px]"><WidgetFrame v-bind="args"><p class="p-4 text-body">The widget draws here.</p></WidgetFrame></div>',
  }),
} satisfies Meta<typeof WidgetFrame>

export default meta
type Story = StoryObj<typeof meta>

export const Viewing: Story = {}

export const Editing: Story = { args: { editing: true } }

export const EditingFixedSize: Story = { args: { editing: true, resizable: false, configurable: false } }

export const WithActions: Story = {
  render: (args) => ({
    components: { WidgetFrame },
    setup: () => ({ args }),
    template: '<div class="h-56 max-w-[420px]"><WidgetFrame v-bind="args"><template #actions><a class="text-body-sm underline" href="#open">Open ↗</a></template><p class="p-4 text-body">The widget draws here.</p></WidgetFrame></div>',
  }),
}

export const Plain: Story = {
  args: { variant: 'plain' },
  render: (args) => ({
    components: { WidgetFrame },
    setup: () => ({ args }),
    template: '<div class="h-20 max-w-[560px]"><WidgetFrame v-bind="args"><h2 class="text-title">Parking</h2></WidgetFrame></div>',
  }),
}

export const PlainEditing: Story = {
  ...Plain,
  args: { variant: 'plain', editing: true, title: 'Section title: Parking' },
}
