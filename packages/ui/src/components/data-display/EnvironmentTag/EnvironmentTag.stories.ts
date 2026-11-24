// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import EnvironmentTag from './EnvironmentTag.vue'

const meta = {
  title: 'Components/Data display/EnvironmentTag',
  component: EnvironmentTag,
  render: (args) => ({
    components: { EnvironmentTag },
    setup: () => ({ args }),
    template: '<EnvironmentTag v-bind="args">TESTING</EnvironmentTag>',
  }),
} satisfies Meta<typeof EnvironmentTag>

export default meta
type Story = StoryObj<typeof meta>

export const Testing: Story = {}

export const Local: Story = {
  render: () => ({
    components: { EnvironmentTag },
    template: '<EnvironmentTag>LOCAL</EnvironmentTag>',
  }),
}
