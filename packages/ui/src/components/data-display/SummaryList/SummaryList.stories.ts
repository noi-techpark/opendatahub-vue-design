// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SummaryList from './SummaryList.vue'
import Tag from '../Tag/Tag.vue'

const meta = {
  title: 'Components/Data display/SummaryList',
  component: SummaryList,
  args: {
    items: [
      { label: 'Who handles it', value: 'The Open Data Hub team.' },
      { label: 'What happens next', value: 'Your request is saved in your account under Requests.' },
    ],
  },
  argTypes: { variant: { control: 'inline-radio', options: ['panel', 'plain'] } },
  render: (args) => ({
    components: { SummaryList },
    setup: () => ({ args }),
    template: '<div class="w-[700px] max-w-full"><SummaryList v-bind="args" /></div>',
  }),
} satisfies Meta<typeof SummaryList>

export default meta
type Story = StoryObj<typeof meta>

export const Panel: Story = { parameters: { showcase: { viewports: [1280, 375] } } }

export const Stacked: Story = {
  args: { stacked: true, items: [{ label: 'What happens next', value: 'Your request is saved in your account under Requests.' }] },
}

export const Plain: Story = {
  args: {
    variant: 'plain',
    items: [{ label: 'Request number', value: 'REQ-2026-0148' }, { label: 'Status' }],
  },
  parameters: { showcase: { viewports: [1280, 375] } },
  render: (args) => ({
    components: { SummaryList, Tag },
    setup: () => ({ args }),
    template: `
      <div class="w-[554px] max-w-full">
        <SummaryList v-bind="args">
          <template #value="{ item }"><Tag v-if="item.label === 'Status'">Sent</Tag><template v-else>{{ item.value }}</template></template>
        </SummaryList>
      </div>`,
  }),
}
