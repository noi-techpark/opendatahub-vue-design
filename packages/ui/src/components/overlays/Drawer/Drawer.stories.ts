// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Button from '../../actions/Button/Button.vue'
import Drawer from './Drawer.vue'

const meta = {
  title: 'Components/Overlays/Drawer',
  component: Drawer,
  parameters: { showcase: { height: 460 } },
  args: { title: 'Filters', side: 'left' },
  argTypes: { side: { control: 'inline-radio', options: ['left', 'right'] } },
  render: (args) => ({
    components: { Drawer, Button },
    setup: () => ({ args, open: ref(false) }),
    template: `
      <div>
        <Button @click="open = true">Open drawer</Button>
        <Drawer v-bind="args" v-model:open="open">
          <p class="p-4 text-body">Content scrolls inside the drawer. Focus is trapped, Esc and the overlay close it.</p>
          <template #footer>
            <Button variant="primary" size="lg" block @click="open = false">Show results</Button>
          </template>
        </Drawer>
      </div>`,
  }),
} satisfies Meta<typeof Drawer>

export default meta
type Story = StoryObj<typeof meta>

export const Left: Story = {}

export const Right: Story = { args: { side: 'right', title: 'Menu' } }

export const Large: Story = { args: { side: 'right', size: 'lg', title: 'Preview' } }

export const BottomSheet: Story = { args: { side: 'bottom', title: 'Preview' } }

export const HeaderlessWithOwnClose: Story = {
  args: { side: 'right', size: 'lg', headerless: true, title: 'Preview' },
}
