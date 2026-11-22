// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import PermissionChecklist from './PermissionChecklist.vue'

const meta = {
  title: 'Domain/Account/PermissionChecklist',
  component: PermissionChecklist,
  parameters: { showcase: { viewports: [1280, 375] } },
  args: {
    title: 'This token will be able to:',
    items: [
      'Read open datasets (REST, GraphQL)',
      'Read Upon Request datasets you were granted',
      'Use your Basic quota (50 RPS)',
      'Cannot push or edit data',
    ],
  },
} satisfies Meta<typeof PermissionChecklist>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
