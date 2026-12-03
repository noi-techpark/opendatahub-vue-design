// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import MorePopover from './MorePopover.vue'

const meta = {
  title: 'Components/Overlays/MorePopover',
  component: MorePopover,
  args: { label: 'All providers' },
  render: (args) => ({
    components: { MorePopover },
    setup: () => ({ args }),
    template: `
      <p class="flex items-center gap-1.5 pb-32">
        <span class="font-semibold">SASA</span>
        <MorePopover v-bind="args">
          +2
          <template #content>
            <ul class="flex flex-col gap-1"><li>SASA</li><li>Municipality of Bolzano</li><li>STA</li></ul>
          </template>
        </MorePopover>
      </p>`,
  }),
} satisfies Meta<typeof MorePopover>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AtTheEndOfARow: Story = { args: { align: 'end' } }
