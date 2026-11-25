// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import HelpPopover from './HelpPopover.vue'

const meta = {
  title: 'Components/Overlays/HelpPopover',
  component: HelpPopover,
  args: { label: 'About the field notation' },
  render: (args) => ({
    components: { HelpPopover },
    setup: () => ({ args }),
    template:
      '<p class="flex items-center gap-1 pb-24 text-body-sm text-ink-muted">Based on 46,566 records <HelpPopover v-bind="args">A field with * is a wildcard key. [*] marks the elements of an array.</HelpPopover></p>',
  }),
} satisfies Meta<typeof HelpPopover>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AtTheEndOfARow: Story = { args: { align: 'end' } }
