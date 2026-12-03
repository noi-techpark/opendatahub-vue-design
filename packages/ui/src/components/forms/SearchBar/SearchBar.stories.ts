// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import SearchBar from './SearchBar.vue'

const meta = {
  title: 'Components/Forms/SearchBar',
  component: SearchBar,
  args: {
    placeholder: 'Search datasets, e.g. parking or bike sharing',
    sortOptions: [
      { value: 'most-used', label: 'Most used' },
      { value: 'recent', label: 'Recently updated' },
      { value: 'name', label: 'Name' },
    ],
  },
  render: (args) => ({
    components: { SearchBar },
    setup: () => ({ args, query: ref(''), sort: ref('most-used'), submitted: ref('') }),
    template: `
      <div class="flex flex-col gap-3">
        <SearchBar v-bind="args" v-model:query="query" v-model:sort="sort" @submit="submitted = $event" />
        <p class="text-body-sm text-ink-muted">Submitted: "{{ submitted }}" · sort: {{ sort }}</p>
      </div>`,
  }),
} satisfies Meta<typeof SearchBar>

export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = { parameters: { showcase: { viewports: [1280, 375] } } }

export const Mobile: Story = { globals: { viewport: { value: 'mobile', isRotated: false } } }

export const WithoutSort: Story = { args: { sortOptions: undefined } }

export const WithText: Story = {
  render: (args) => ({
    components: { SearchBar },
    setup: () => ({ args, query: ref('parking'), cleared: ref(0) }),
    template: `
      <div class="flex flex-col gap-3">
        <SearchBar v-bind="args" v-model:query="query" clear-label="Clear the search" @clear="cleared++" />
        <p class="text-body-sm text-ink-muted">Cleared: {{ cleared }} times</p>
      </div>`,
  }),
}
