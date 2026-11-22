// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import FactList from './FactList.vue'

const meta = {
  title: 'Components/Data display/FactList',
  component: FactList,
  args: {
    items: [
      { label: 'Time coverage', value: 'from 2014 · ongoing', strong: true, note: 'Signed out, you can query the last 5–100 days.' },
      { label: 'Availability', value: 'Open', strong: true },
      { label: 'Licence', value: 'CC0: Public Domain (dataset)' },
      { label: 'API', value: 'mobility.api.opendatahub.com/v2/flat/ParkingStation', mono: true },
    ],
  },
} satisfies Meta<typeof FactList>

export default meta
type Story = StoryObj<typeof meta>

export const Compact: Story = { render: (args) => ({ components: { FactList }, setup: () => ({ args }), template: '<div class=\'max-w-[300px]\'><FactList v-bind="args" /></div>' }) }

export const Wide: Story = { args: { variant: 'wide' }, parameters: { showcase: { viewports: [1280, 375] } } }
