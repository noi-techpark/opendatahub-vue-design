// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { KeyRound } from '@lucide/vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Button from '../../actions/Button/Button.vue'
import Modal from './Modal.vue'

const meta = {
  title: 'Components/Overlays/Modal',
  component: Modal,
  parameters: { showcase: { height: 460 } },
  args: { title: 'Remove bookmark?', description: 'Removing Parking real-time availability from bookmarks also turns off its 3 notifications.', size: 'md' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    titleSize: { control: 'inline-radio', options: ['md', 'lg'] },
  },
  render: (args) => ({
    components: { Modal, Button, KeyRound },
    setup: () => ({ args, open: ref(false) }),
    template: `
      <div>
        <Button @click="open = true">Open modal</Button>
        <Modal v-bind="args" v-model:open="open">
          <p class="text-body">Focus is trapped inside, Esc and the overlay close it, and focus returns to the button.</p>
          <template #footer>
            <Button variant="primary" size="lg" @click="open = false">Confirm</Button>
            <Button size="lg" @click="open = false">Cancel</Button>
          </template>
        </Modal>
      </div>`,
  }),
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = { args: { size: 'sm' } }

export const Large: Story = { args: { size: 'lg', description: undefined, title: 'Terms of use' } }

export const WelcomeTitle: Story = {
  args: { size: 'lg', titleSize: 'lg', title: 'Welcome to Open Data Hub', description: 'Your email is confirmed. Here is what you can do now.' },
}

export const WithIcon: Story = {
  args: { title: 'Save your token', description: undefined },
  render: (args) => ({
    components: { Modal, Button, KeyRound },
    setup: () => ({ args, open: ref(true) }),
    template: `
      <Modal v-bind="args" v-model:open="open">
        <template #icon><KeyRound /></template>
        <p class="text-body">The icon slot sits left of the title.</p>
        <template #footer><Button size="lg" @click="open = false">Done</Button></template>
      </Modal>`,
  }),
}

export const WithoutFooter: Story = {
  args: { title: 'Notice', description: undefined },
  render: (args) => ({
    components: { Modal },
    setup: () => ({ args, open: ref(true) }),
    template: `<Modal v-bind="args" v-model:open="open"><p class="text-body">Only a body; the close button dismisses it.</p></Modal>`,
  }),
}
