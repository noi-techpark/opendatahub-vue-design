// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CardButton from './CardButton.vue'

const meta = {
  title: 'Components/Actions/CardButton',
  component: CardButton,
  args: {
    title: 'Time series chart',
    description: 'One measurement for up to four stations over a period.',
    cue: 'Preview and add',
  },
  render: (args) => ({
    components: { CardButton },
    setup: () => ({ args }),
    template: '<div class="max-w-[420px]"><CardButton v-bind="args"><template #footer>Default size 6 × 4</template></CardButton></div>',
  }),
} satisfies Meta<typeof CardButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const TitleOnly: Story = { args: { description: undefined, cue: undefined } }

export const Disabled: Story = { args: { disabled: true } }
