// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Bookmark, X } from '@lucide/vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import IconButton from './IconButton.vue'

const meta = {
  title: 'Components/Actions/IconButton',
  component: IconButton,
  args: { label: 'Close', size: 'sm' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] } },
  render: (args) => ({
    components: { IconButton, X },
    setup: () => ({ args }),
    template: '<IconButton v-bind="args"><X class="size-4" aria-hidden="true" /></IconButton>',
  }),
} satisfies Meta<typeof IconButton>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Sizes: Story = {
  render: () => ({
    components: { IconButton, X },
    template: `
      <div class="flex items-center gap-3">
        <IconButton label="Close" size="sm"><X class="size-4" aria-hidden="true" /></IconButton>
        <IconButton label="Close" size="md"><X class="size-5" aria-hidden="true" /></IconButton>
      </div>`,
  }),
}

export const Toggle: Story = {
  render: () => ({
    components: { IconButton, Bookmark },
    setup: () => ({ saved: ref(false) }),
    template: `
      <IconButton label="Bookmark" :pressed="saved" @click="saved = !saved">
        <Bookmark class="size-5" :fill="saved ? 'currentColor' : 'none'" aria-hidden="true" />
      </IconButton>`,
  }),
}
