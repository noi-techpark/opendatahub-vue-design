// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TextDivider from './TextDivider.vue'

const meta = {
  title: 'Components/Layout/TextDivider',
  component: TextDivider,
  render: () => ({
    components: { TextDivider },
    template: '<div class="w-[386px]"><TextDivider>or sign in with</TextDivider></div>',
  }),
} satisfies Meta<typeof TextDivider>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}
