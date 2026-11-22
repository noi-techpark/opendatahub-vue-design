// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import FeatureList from './FeatureList.vue'

const meta = {
  title: 'Components/Data display/FeatureList',
  component: FeatureList,
  args: {
    items: [
      { title: 'Always up to date', description: 'Real-time and historical data updated continuously by the providers themselves.' },
      { title: 'Standardised formats', description: 'REST, MQTT, GraphQL, SPARQL, JSON and CSV. One data model across all domains.' },
      { title: 'Open & free', description: 'Most datasets are openly accessible without an API key; selected ones on request.' },
      { title: '240+ datasets', description: 'Mobility, tourism, environment, agriculture, energy and municipal services.' },
    ],
  },
  parameters: { showcase: { viewports: [1280, 375] } },
} satisfies Meta<typeof FeatureList>

export default meta
type Story = StoryObj<typeof meta>

export const FourColumns: Story = {}

export const TwoItems: Story = {
  args: {
    items: [
      { title: 'Always up to date', description: 'Real-time and historical data updated continuously by the providers themselves.' },
      { title: 'Open & free', description: 'Most datasets are openly accessible without an API key; selected ones on request.' },
    ],
  },
}
