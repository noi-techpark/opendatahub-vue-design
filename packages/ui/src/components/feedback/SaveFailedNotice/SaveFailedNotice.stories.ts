// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SaveFailedNotice from './SaveFailedNotice.vue'

const meta = {
  title: 'Components/Feedback/SaveFailedNotice',
  component: SaveFailedNotice,
  args: {
    message: 'Your language was changed here but could not be saved to your account.',
    retryLabel: 'Try again',
  },
} satisfies Meta<typeof SaveFailedNotice>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
