// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import HeroSearch from './HeroSearch.vue'

const meta = {
  title: 'Domain/Catalog/HeroSearch',
  component: HeroSearch,
  parameters: { layout: 'fullscreen' },
  args: {
    eyebrow: 'Open Data Hub · Data Platform',
    title: 'Real data.\nReady to use.',
    description: '240+ datasets on mobility, tourism, environment and agriculture. Open, standardised, always up to date.',
    placeholder: 'Search datasets, e.g. parking, weather, trails…',
    topics: [
      { label: 'Parking occupancy', href: '#parking' },
      { label: 'E-charging', href: '#charging' },
      { label: 'Weather forecast', href: '#weather' },
      { label: 'Events', href: '#events' },
    ],
  },
  render: (args) => ({
    components: { HeroSearch },
    setup: () => ({ args, query: ref('') }),
    template: '<HeroSearch v-bind="args" v-model:query="query" />',
  }),
} satisfies Meta<typeof HeroSearch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithoutTopics: Story = { args: { topics: [] } }

export const TitleOnly: Story = { args: { eyebrow: undefined, description: undefined, topics: [] } }
