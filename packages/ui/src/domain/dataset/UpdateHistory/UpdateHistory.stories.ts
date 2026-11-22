// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import UpdateHistory from './UpdateHistory.vue'

const meta = {
  title: 'Domain/Dataset/UpdateHistory',
  component: UpdateHistory,
  parameters: { showcase: { viewports: [1280, 375] } },
  args: {
    caption: 'Update history of this distribution',
    latest: { author: 'skidata.push', initials: 'SK', message: 'Latest import: 12 stations updated', hash: '7fd92dc', verified: true, time: '4 minutes ago' },
    entries: [
      { kind: 'schema', message: 'Add field smetadata.municipality', author: 'odh.admin', initials: 'MR', time: '3 days ago' },
      { kind: 'data', message: 'Daily import: 184 stations', author: 'skidata.push', initials: 'SK', time: 'yesterday', verified: true },
      { kind: 'licence', message: 'Licence set to CC0', author: 'odh.admin', initials: 'MR', time: '2 months ago' },
      { kind: 'metadata', message: 'Update description and keywords', author: 'lts.push.import', initials: 'LT', time: '8 months ago' },
    ],
  },
} satisfies Meta<typeof UpdateHistory>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NotVerified: Story = { args: { latest: { author: 'famas.import', initials: 'FA', message: 'Backfill 2024 measurements', hash: '1ab44e0', time: '3 months ago' } } }
