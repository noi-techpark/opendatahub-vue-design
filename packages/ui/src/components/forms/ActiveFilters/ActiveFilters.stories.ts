// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import ActiveFilters from './ActiveFilters.vue'

const all = [
  { id: 'mobility', label: 'Mobility' },
  { id: 'open', label: 'Open' },
  { id: 'cc-by', label: 'CC-BY' },
  { id: 'realtime', label: 'Real-time: Yes' },
]

const meta = {
  title: 'Components/Forms/ActiveFilters',
  component: ActiveFilters,
  args: { filters: all },
  render: () => ({
    components: { ActiveFilters },
    setup: () => ({ filters: ref(all) }),
    template: `
      <ActiveFilters
        :filters="filters"
        @remove="(id) => (filters = filters.filter((f) => f.id !== id))"
        @clear="filters = []"
      />`,
  }),
} satisfies Meta<typeof ActiveFilters>

export default meta
type Story = StoryObj<typeof meta>

export const Interactive: Story = {}

export const Wrapping: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
}

export const Empty: Story = {
  args: { filters: [] },
  render: (args) => ({
    components: { ActiveFilters },
    setup: () => ({ args }),
    template: '<div><p class="text-body-sm text-ink-muted">Renders nothing when there are no filters.</p><ActiveFilters v-bind="args" /></div>',
  }),
}
