// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SectionHeading from './SectionHeading.vue'

const meta = {
  title: 'Components/Layout/SectionHeading',
  component: SectionHeading,
  args: { title: 'Explore by domain' },
} satisfies Meta<typeof SectionHeading>

export default meta
type Story = StoryObj<typeof meta>

export const TitleOnly: Story = {}

export const WithEyebrow: Story = {
  args: { eyebrow: 'Why Open Data Hub', title: 'Data you can build a product on.' },
}

export const WithDescription: Story = {
  args: { title: 'Parking', description: 'Free places and charging points in Bolzano, updated every few minutes.' },
}

export const WithAction: Story = {
  render: (args) => ({
    components: { SectionHeading },
    setup: () => ({ args }),
    template: `
      <SectionHeading v-bind="args">
        <template #action><a href="#datasets">All datasets →</a></template>
      </SectionHeading>`,
  }),
}
