// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from '../../actions/Button/Button.vue'
import PageHeader from './PageHeader.vue'

const meta = {
  title: 'Components/Layout/PageHeader',
  component: PageHeader,
  args: { title: 'Saved queries', count: 14, description: 'Searches, filters and views saved as a link. Open one to go back to the same place.' },
  render: (args) => ({
    components: { PageHeader, Button },
    setup: () => ({ args }),
    template: '<PageHeader v-bind="args"><template #actions><Button size="lg">+ Save a link</Button></template></PageHeader>',
  }),
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const TitleOnly: Story = { args: { count: undefined, description: undefined }, render: (args) => ({ components: { PageHeader }, setup: () => ({ args }), template: '<PageHeader v-bind="args" />' }) }
