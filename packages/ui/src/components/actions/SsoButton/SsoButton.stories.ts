// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SsoButton from './SsoButton.vue'

const meta = {
  title: 'Components/Actions/SsoButton',
  component: SsoButton,
  render: (args) => ({
    components: { SsoButton },
    setup: () => ({ args }),
    template: '<div class="w-[386px]"><SsoButton v-bind="args">NOI Techpark</SsoButton></div>',
  }),
} satisfies Meta<typeof SsoButton>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Providers: Story = {
  render: () => ({
    components: { SsoButton },
    template: `
      <div class="flex w-[386px] flex-col gap-2">
        <SsoButton href="#">NOI Techpark</SsoButton>
        <SsoButton href="#">Eurac Research / unibz</SsoButton>
        <SsoButton>YANOVIS</SsoButton>
        <SsoButton disabled>Unavailable provider</SsoButton>
      </div>`,
  }),
}
