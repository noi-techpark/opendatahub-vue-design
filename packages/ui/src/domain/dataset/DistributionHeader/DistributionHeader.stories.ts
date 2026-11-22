// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from '../../../components/actions/Button/Button.vue'
import Tag from '../../../components/data-display/Tag/Tag.vue'
import DistributionHeader from './DistributionHeader.vue'

const meta = {
  title: 'Domain/Dataset/DistributionHeader',
  component: DistributionHeader,
  parameters: { showcase: { viewports: [1280, 375] } },
  args: {
    title: 'Stations and occupancy',
    description: 'Station metadata and the latest number of free spaces for every car park and on-street sensor.',
    datasetTitle: 'Parking real-time availability',
    datasetHref: '#dataset',
    siblingsLabel: '3 distributions in this dataset',
    siblings: [
      { label: 'Stations and occupancy', href: '#a', aside: 'Content', current: true },
      { label: 'Occupancy history', href: '#b', aside: 'Time series' },
      { label: 'Occupancy export 2012–2020', href: '#c', aside: 'Archive' },
    ],
    tabs: [
      { label: 'Overview', href: '#overview', current: true },
      { label: 'Explore data', href: '#explore' },
      { label: 'Schema', href: '#schema' },
    ],
  },
} satisfies Meta<typeof DistributionHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => ({
    components: { DistributionHeader, Button, Tag },
    setup: () => ({ args }),
    template: `
      <DistributionHeader v-bind="args">
        <template #breadcrumb>Datasets / Mobility / Parking real-time availability / Stations and occupancy</template>
        <template #badges><Tag tone="dark">Distribution</Tag><Tag tone="muted">Content · JSON</Tag></template>
        <template #meta>Updated 4 minutes ago · skidata, famas</template>
        <template #actions><Button>Try the API</Button><Button>Download</Button></template>
      </DistributionHeader>`,
  }),
}
