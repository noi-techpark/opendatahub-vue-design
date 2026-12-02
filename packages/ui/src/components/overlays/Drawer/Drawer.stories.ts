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

export const NonModalMinimizable: Story = {
  args: { side: 'right', title: 'Add widget', modal: false, minimizable: true },
  render: (args) => ({
    components: { Drawer, Button },
    setup: () => ({ args, open: ref(false), minimized: ref(false) }),
    template: `
      <div class="flex flex-col gap-3">
        <Button @click="open = true">Open drawer</Button>
        <p class="text-body">The page stays usable and keeps its layout while the drawer floats over its edge.</p>
        <Drawer v-bind="args" v-model:open="open" v-model:minimized="minimized">
          <p class="p-4 text-body">Minimize folds the drawer into a tab at its edge; the tab restores it with its content as it was.</p>
          <template #tab>Add widget: Time series chart</template>
        </Drawer>
      </div>`,
  }),
}

export const MinimizedTabOnTop: Story = {
  args: {
    side: 'right',
    title: 'Add widget',
    modal: false,
    minimizable: true,
    tabPosition: 'start',
    tabTone: 'accent',
  },
  argTypes: {
    tabPosition: { control: 'inline-radio', options: ['start', 'center', 'end'] },
    tabTone: { control: 'inline-radio', options: ['neutral', 'accent'] },
  },
  render: (args) => ({
    components: { Drawer, Button },
    setup: () => ({ args, open: ref(false), minimized: ref(false) }),
    template: `
      <div class="flex flex-col gap-3">
        <Button @click="open = true">Open drawer</Button>
        <p class="text-body">Minimized, the drawer leaves a tab at the top of its edge, filled with the accent green.</p>
        <Drawer v-bind="args" v-model:open="open" v-model:minimized="minimized">
          <p class="p-4 text-body">The tab restores the drawer with its content as it was.</p>
          <template #tab>Add widget: Time series chart</template>
        </Drawer>
      </div>`,
  }),
}
