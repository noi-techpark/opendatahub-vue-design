// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import RemovableChip from './RemovableChip.vue'

const meta = {
  title: 'Components/Forms/RemovableChip',
  component: RemovableChip,
  args: { label: 'Mobility' },
} satisfies Meta<typeof RemovableChip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Several: Story = {
  render: () => ({
    components: { RemovableChip },
    template: `
      <div class="flex gap-2">
        <RemovableChip label="Mobility" />
        <RemovableChip label="Open" />
        <RemovableChip label="CC-BY" />
      </div>`,
  }),
}
