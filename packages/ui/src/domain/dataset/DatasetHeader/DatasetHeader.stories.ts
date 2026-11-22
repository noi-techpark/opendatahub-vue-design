// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from '../../../components/actions/Button/Button.vue'
import Tag from '../../../components/data-display/Tag/Tag.vue'
import DatasetHeader from './DatasetHeader.vue'

const meta = {
  title: 'Domain/Dataset/DatasetHeader',
  component: DatasetHeader,
  parameters: { showcase: { viewports: [1280, 375] } },
  args: { title: 'Regional bus and train timetables', description: 'Stops, timetables and live departures of South Tyrol’s regional buses and trains.' },
} satisfies Meta<typeof DatasetHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => ({
    components: { DatasetHeader, Button, Tag },
    setup: () => ({ args }),
    template: `
      <DatasetHeader v-bind="args">
        <template #breadcrumb>Datasets / Mobility / Regional bus and train timetables</template>
        <template #badges><Tag tone="success">Open</Tag><Tag tone="success">Core / Production</Tag></template>
        <template #actions><Button variant="primary">Bookmark</Button></template>
        <p>Agency: STA · Data from 2019</p>
      </DatasetHeader>`,
  }),
}
